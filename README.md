# TCA8418 Matrix Keypad for micro:bit V2

MakeCode extension for the TCA8418 I2C matrix keypad
controller for BBC micro:bit V2.

The extension supports a 4x4 matrix keypad with 16 keys,
background polling, key events and custom key mapping.

## Keypad module

<img src="matrix%20keypad%20tca8418.jpg" width="400" alt="TCA8418 Matrix Keypad">

## Features

- I2C communication
- 16-key matrix keypad support
- Key press detection
- Key release detection
- Current key state detection
- Key hold detection
- Last pressed key
- 32-key software buffer
- Automatic background polling with 10 ms delay
- Custom keypad mapping
- English and Polish MakeCode blocks
- No interrupt pin required

## Hardware

- BBC micro:bit V2
- TCA8418 I2C keypad controller
- 4x4 matrix keypad module

## Wiring

| TCA8418 | micro:bit V2 |
|---------|--------------|
| VCC     | 3V           |
| GND     | GND          |
| SDA     | P20          |
| SCL     | P19          |
| INT     | Not required |

I2C address: `0x34` (52 decimal).

## Keypad layout

| 1 | 2 | 3 | A |
|---|---|---|---|
| 4 | 5 | 6 | B |
| 7 | 8 | 9 | C |
| * | 0 | # | D |

## Default hardware mapping

The default mapping is based on the tested keypad module.

| TCA8418 | COL0 | COL1 | COL2 | COL3 |
|---------|------|------|------|------|
| ROW0    | *    | 0    | #    | D    |
| ROW1    | 7    | 8    | 9    | C    |
| ROW2    | 4    | 5    | 6    | B    |
| ROW3    | 1    | 2    | 3    | A    |

Default mapping string:

`*0#D789C456B123A`

This mapping was determined through software tests.
Physical PCB connections have not been independently verified.

## Available functions

| Function | Description |
|----------|-------------|
| init() | Initialize keypad |
| readKey() | Read next buffered key |
| hasEvent() | Check if a key is available |
| lastKey() | Return last pressed key |
| isPressed(key) | Check current key state |
| onKeyPressed(key, handler) | Key press event |
| onKeyReleased(key, handler) | Key release event |
| setKeymap(mapping) | Set custom key mapping |
| clearBuffer() | Clear software key buffer |

## Basic example

```typescript
TCA8418.init()

basic.forever(function () {
    let key = TCA8418.readKey()

    if (key != "") {
        basic.showString(key)
    }

    basic.pause(20)
})
```

## Key press event

```typescript
TCA8418.init()

TCA8418.onKeyPressed("1", function () {
    basic.showNumber(1)
})
```

## Key release event

```typescript
TCA8418.init()

TCA8418.onKeyReleased("1", function () {
    basic.clearScreen()
})
```

## Check if a key is held

```typescript
TCA8418.init()

basic.forever(function () {
    if (TCA8418.isPressed("5")) {
        basic.showNumber(5)
    } else {
        basic.clearScreen()
    }

    basic.pause(20)
})
```

## Last pressed key

```typescript
TCA8418.init()

input.onButtonPressed(Button.A, function () {
    basic.showString(TCA8418.lastKey())
})
```

## Custom keypad mapping

For a standard row-oriented 4x4 keypad:

```typescript
TCA8418.init()
TCA8418.setKeymap("123A456B789C*0#D")
```

The mapping must contain exactly 16 characters.

## Clear keypad buffer

```typescript
TCA8418.clearBuffer()
```

## Language support

The extension includes English and Polish block names.

| English | Polski |
|---------|--------|
| initialize keypad | inicjalizuj klawiaturę |
| read key | odczytaj klawisz |
| key available | czy jest klawisz do odczytu |
| last pressed key | ostatni naciśnięty klawisz |
| key is pressed | klawisz jest wciśnięty |
| on key pressed | kiedy klawisz zostanie naciśnięty |
| on key released | kiedy klawisz zostanie zwolniony |
| set keypad mapping | ustaw mapowanie klawiatury |
| clear keypad buffer | wyczyść bufor klawiatury |

Block names are selected according to the MakeCode
editor language.

## Installation

1. Open Microsoft MakeCode for micro:bit.
2. Create a new project.
3. Open Extensions.
4. Paste the following repository URL:

https://github.com/pawelkasprowicz/pxt-tca8418-matrix-keypad

5. Select and add the extension.

## Documentation

Texas Instruments TCA8418 datasheet:

https://www.ti.com/lit/ds/symlink/tca8418.pdf

## Supported platforms

- BBC micro:bit V2
- Microsoft MakeCode Blocks
- Microsoft MakeCode JavaScript

## Author

Pawel Kasprowicz