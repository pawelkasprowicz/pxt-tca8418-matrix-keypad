//% color=#007ACC icon="\uf11c" block="TCA8418 Matrix Keypad"
//% block.loc.pl="Klawiatura matrycowa TCA8418"
namespace TCA8418 {

    const ADDRESS = 0x34
    const EVENT_SOURCE = 8418

    let initialized = false
    let running = false
    let last = ""

    let queue: string[] = []
    let pressed: string[] = []

    let keymap = "*0#D789C456B123A"

    function writeRegister(reg: number, value: number): void {
        let buf = pins.createBuffer(2)
        buf[0] = reg
        buf[1] = value
        pins.i2cWriteBuffer(ADDRESS, buf, false)
    }

    function readRegister(reg: number): number {
        pins.i2cWriteNumber(
            ADDRESS,
            reg,
            NumberFormat.UInt8BE,
            true
        )

        return pins.i2cReadNumber(
            ADDRESS,
            NumberFormat.UInt8BE,
            false
        )
    }

    function decodeKey(code: number): string {
        if (code < 1 || code > 80) {
            return ""
        }

        let row = Math.idiv(code - 1, 10)
        let col = (code - 1) % 10

        if (row < 4 && col < 4) {
            return keymap.charAt(row * 4 + col)
        }

        return ""
    }

    function processEvents(): void {

        let count = readRegister(0x03) & 0x0F

        if (count > 10) {
            count = 10
        }

        for (let i = 0; i < count; i++) {

            let event = readRegister(0x04)
            let code = event & 0x7F
            let key = decodeKey(code)

            if (key != "") {

                let ascii = key.charCodeAt(0)

                if ((event & 0x80) != 0) {

                    last = key

                    if (pressed.indexOf(key) < 0) {
                        pressed.push(key)
                    }

                    if (queue.length >= 32) {
                        queue.shift()
                    }

                    queue.push(key)

                    control.raiseEvent(
                        EVENT_SOURCE,
                        ascii
                    )

                } else {

                    let index = pressed.indexOf(key)

                    if (index >= 0) {
                        pressed.removeAt(index)
                    }

                    control.raiseEvent(
                        EVENT_SOURCE,
                        ascii + 256
                    )
                }
            }
        }

        if (count > 0) {
            writeRegister(0x02, 0x01)
        }
    }

    /**
     * Initialize the TCA8418 matrix keypad.
     */
    //% block="initialize keypad"
    //% block.loc.pl="inicjalizuj klawiaturę"
    //% weight=100
    export function init(): void {

        initialized = false

        writeRegister(0x1D, 0x0F)
        writeRegister(0x1E, 0x0F)
        writeRegister(0x1F, 0x00)

        writeRegister(0x01, 0x01)

        for (let i = 0; i < 10; i++) {
            readRegister(0x04)
        }

        writeRegister(0x02, 0x1F)

        queue = []
        pressed = []
        last = ""

        initialized = true

        if (!running) {

            running = true

            control.inBackground(function () {

                while (true) {

                    if (initialized) {
                        processEvents()
                    }

                    basic.pause(10)
                }
            })
        }
    }

    /**
     * Read the next key from the software buffer.
     */
    //% block="read key"
    //% block.loc.pl="odczytaj klawisz"
    //% weight=90
    export function readKey(): string {

        if (queue.length > 0) {
            return queue.shift()
        }

        return ""
    }

    /**
     * Check whether a key is available in the buffer.
     */
    //% block="key available"
    //% block.loc.pl="czy jest klawisz do odczytu"
    //% weight=80
    export function hasEvent(): boolean {
        return queue.length > 0
    }

    /**
     * Return the last pressed key.
     */
    //% block="last pressed key"
    //% block.loc.pl="ostatni naciśnięty klawisz"
    //% weight=70
    export function lastKey(): string {
        return last
    }

    /**
     * Check whether a selected key is currently pressed.
     */
    //% block="key %key is pressed"
    //% block.loc.pl="klawisz %key jest wciśnięty"
    //% key.defl="1"
    //% weight=60
    export function isPressed(key: string): boolean {
        return pressed.indexOf(key) >= 0
    }

    /**
     * Run code when a selected key is pressed.
     */
    //% block="on key %key pressed"
    //% block.loc.pl="kiedy klawisz %key zostanie naciśnięty"
    //% key.defl="1"
    //% weight=50
    export function onKeyPressed(
        key: string,
        handler: () => void
    ): void {

        if (key.length == 1) {

            control.onEvent(
                EVENT_SOURCE,
                key.charCodeAt(0),
                handler
            )
        }
    }

    /**
     * Run code when a selected key is released.
     */
    //% block="on key %key released"
    //% block.loc.pl="kiedy klawisz %key zostanie zwolniony"
    //% key.defl="1"
    //% weight=40
    export function onKeyReleased(
        key: string,
        handler: () => void
    ): void {

        if (key.length == 1) {

            control.onEvent(
                EVENT_SOURCE,
                key.charCodeAt(0) + 256,
                handler
            )
        }
    }

    /**
     * Set a custom 16-character keypad mapping.
     */
    //% block="set keypad mapping %mapping"
    //% block.loc.pl="ustaw mapowanie klawiatury %mapping"
    //% mapping.defl="*0#D789C456B123A"
    //% weight=30
    export function setKeymap(mapping: string): void {

        if (mapping.length == 16) {
            keymap = mapping
        }
    }

    /**
     * Clear all unread keys from the software buffer.
     */
    //% block="clear keypad buffer"
    //% block.loc.pl="wyczyść bufor klawiatury"
    //% weight=20
    export function clearBuffer(): void {
        queue = []
    }
}