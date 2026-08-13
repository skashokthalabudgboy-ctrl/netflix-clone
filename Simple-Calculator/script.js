// ==========================================
// Professional Calculator
// HTML • CSS • JavaScript
// ==========================================

const display = document.getElementById("display");
const history = document.getElementById("history");
const buttons = document.querySelectorAll("button");

let expression = "";

// ==========================================
// Display
// ==========================================

function updateDisplay() {
    display.value = expression || "0";
}

// ==========================================
// Convert display symbols to calculator symbols
// ==========================================

function convertExpression(value) {
    return value
        .replace(/×/g, "*")
        .replace(/÷/g, "/")
        .replace(/−/g, "-");
}

// ==========================================
// Calculate Expression
// Supports:
// +  Addition
// -  Subtraction
// *  Multiplication
// /  Division
// %  Percentage
// ==========================================

function evaluateExpression(input) {

    const expressionText = convertExpression(input);

    let position = 0;

    // Skip spaces
    function skipSpaces() {
        while (expressionText[position] === " ") {
            position++;
        }
    }

    // Parse numbers
    function parseNumber() {

        skipSpaces();

        const start = position;

        while (
            position < expressionText.length &&
            /[0-9.]/.test(expressionText[position])
        ) {
            position++;
        }

        const numberText = expressionText.slice(start, position);

        if (numberText === "" || numberText === ".") {
            throw new Error("Invalid number");
        }

        const number = Number(numberText);

        if (Number.isNaN(number)) {
            throw new Error("Invalid number");
        }

        return number;
    }

    // Primary values
    function parsePrimary() {

        skipSpaces();

        // Positive number
        if (expressionText[position] === "+") {
            position++;
            return parsePrimary();
        }

        // Negative number
        if (expressionText[position] === "-") {
            position++;
            return -parsePrimary();
        }

        return parseNumber();
    }

    // Percentage
    function parsePercentage() {

        let value = parsePrimary();

        skipSpaces();

        while (expressionText[position] === "%") {

            value = value / 100;

            position++;
            skipSpaces();
        }

        return value;
    }

    // Multiplication and Division
    function parseMultiplication() {

        let value = parsePercentage();

        while (true) {

            skipSpaces();

            if (expressionText[position] === "*") {

                position++;

                value *= parsePercentage();

            } else if (expressionText[position] === "/") {

                position++;

                const divisor = parsePercentage();

                if (divisor === 0) {
                    throw new Error("Cannot divide by zero");
                }

                value /= divisor;

            } else {

                break;
            }
        }

        return value;
    }

    // Addition and Subtraction
    function parseAddition() {

        let value = parseMultiplication();

        while (true) {

            skipSpaces();

            if (expressionText[position] === "+") {

                position++;

                value += parseMultiplication();

            } else if (expressionText[position] === "-") {

                position++;

                value -= parseMultiplication();

            } else {

                break;
            }
        }

        return value;
    }

    const result = parseAddition();

    skipSpaces();

    // Make sure the full expression was used
    if (position < expressionText.length) {
        throw new Error("Invalid expression");
    }

    return result;
}

// ==========================================
// Calculate Button
// ==========================================

function calculate() {

    if (expression === "") {
        return;
    }

    try {

        // Save expression in history
        history.textContent = expression;

        // Calculate result
        let result = evaluateExpression(expression);

        // Handle Infinity / invalid results
        if (!Number.isFinite(result)) {
            throw new Error("Invalid result");
        }

        // Round long decimal results
        result = Number(result.toFixed(10));

        // Show result
        expression = result.toString();

        updateDisplay();

    } catch (error) {

        display.value = "Error";

        history.textContent = "Invalid calculation";

        expression = "";

    }
}

// ==========================================
// Clear Calculator
// ==========================================

function clearCalculator() {

    expression = "";

    history.textContent = "Ready";

    display.value = "0";
}

// ==========================================
// Delete Last Character
// ==========================================

function deleteLast() {

    expression = expression.slice(0, -1);

    updateDisplay();
}

// ==========================================
// Add Input
// ==========================================

function addInput(value) {

    // Convert calculator symbols
    if (value === "×") {
        value = "×";
    }

    if (value === "÷") {
        value = "÷";
    }

    if (value === "−") {
        value = "−";
    }

    // Get last character
    const lastCharacter = expression.slice(-1);

    // Prevent two operators together
    if (
        ["+", "−", "×", "÷"].includes(value) &&
        ["+", "−", "×", "÷"].includes(lastCharacter)
    ) {
        return;
    }

    // Prevent multiple decimal points in one number
    if (value === ".") {

        const currentNumber = expression.split(/[+−×÷]/).pop();

        if (currentNumber.includes(".")) {
            return;
        }
    }

    expression += value;

    updateDisplay();
}

// ==========================================
// Button Click Events
// ==========================================

buttons.forEach(button => {

    button.addEventListener("click", () => {

        const value = button.textContent;

        if (value === "AC") {

            clearCalculator();

        } else if (value === "⌫") {

            deleteLast();

        } else if (value === "=") {

            calculate();

        } else {

            addInput(value);

        }

    });

});

// ==========================================
// Keyboard Support
// ==========================================

document.addEventListener("keydown", (event) => {

    const key = event.key;

    // Number
    if (/[0-9]/.test(key)) {

        addInput(key);

    }

    // Decimal
    else if (key === ".") {

        addInput(".");

    }

    // Operators
    else if (key === "+") {

        addInput("+");

    }

    else if (key === "-") {

        addInput("−");

    }

    else if (key === "*") {

        addInput("×");

    }

    else if (key === "/") {

        event.preventDefault();

        addInput("÷");

    }

    else if (key === "%") {

        addInput("%");

    }

    // Enter
    else if (key === "Enter") {

        event.preventDefault();

        calculate();

    }

    // Backspace
    else if (key === "Backspace") {

        deleteLast();

    }

    // Escape
    else if (key === "Escape") {

        clearCalculator();

    }

});

// ==========================================
// Initial State
// ==========================================

history.textContent = "Ready";

display.value = "0";