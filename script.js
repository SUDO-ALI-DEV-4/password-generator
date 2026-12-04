
/* =====================================
   SECUREPASS - PASSWORD GENERATOR
===================================== */



/* =====================================
   1. SELECT HTML ELEMENTS
===================================== */

const passwordInput = document.getElementById("password");

const passwordLength = document.getElementById("passwordLength");

const lengthValue = document.getElementById("lengthValue");

const uppercaseCheckbox = document.getElementById("uppercase");

const lowercaseCheckbox = document.getElementById("lowercase");

const numbersCheckbox = document.getElementById("numbers");

const symbolsCheckbox = document.getElementById("symbols");

const generateButton = document.getElementById("generatePassword");



/* =====================================
   NOTIFICATION SYSTEM
===================================== */

const statusMessage = document.getElementById("statusMessage");

let notificationTimeout;

function showStatus(message, type = "info") {

    if (!statusMessage) return;

    clearTimeout(notificationTimeout);

    statusMessage.textContent = message;

    statusMessage.className = `status-message show ${type}`;

    notificationTimeout = setTimeout(() => {

        statusMessage.classList.remove("show");

    }, 3000);

}


/* =====================================
   2. CHARACTER SETS
===================================== */

const characterSets = {

    uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",

    lowercase: "abcdefghijklmnopqrstuvwxyz",

    numbers: "0123456789",

    symbols: "!@#$%^&*()_+-=[]{}|;:,.<>?"

};


/* =====================================
   3. SECURE RANDOM NUMBER FUNCTION
===================================== */

function secureRandomInt(max) {

    if (!Number.isSafeInteger(max) || max < 1 || max > 0x100000000) {
        throw new RangeError("Invalid random number range.");
    }

    const range = 0x100000000;

    const limit = Math.floor(range / max) * max;

    const randomValues = new Uint32Array(1);

    let randomNumber;

    do {

        crypto.getRandomValues(randomValues);

        randomNumber = randomValues[0];

    } while (randomNumber >= limit);

    return randomNumber % max;

}


/* =====================================
   4. GET SELECTED CHARACTER OPTIONS
===================================== */

function getSelectedCharacters() {

    let characterPool = "";

    const selectedSets = [];

    if (uppercaseCheckbox.checked) {

        characterPool += characterSets.uppercase;

        selectedSets.push(characterSets.uppercase);

    }

    if (lowercaseCheckbox.checked) {

        characterPool += characterSets.lowercase;

        selectedSets.push(characterSets.lowercase);

    }

    if (numbersCheckbox.checked) {

        characterPool += characterSets.numbers;

        selectedSets.push(characterSets.numbers);

    }

    if (symbolsCheckbox.checked) {

        characterPool += characterSets.symbols;

        selectedSets.push(characterSets.symbols);

    }

    return {
        characterPool,
        selectedSets
    };

}


/* =====================================
   5. SHUFFLE PASSWORD CHARACTERS
===================================== */

function secureShuffle(array) {

    for (let i = array.length - 1; i > 0; i--) {

        const j = secureRandomInt(i + 1);

        [array[i], array[j]] = [array[j], array[i]];

    }

    return array;

}



/* =====================================
   IMPROVED GENERATOR VALIDATION
===================================== */

function generatePassword() {

    const length = Number(passwordLength.value);

    const {
        characterPool,
        selectedSets
    } = getSelectedCharacters();


    // Validate password length

    if (!Number.isInteger(length) || length < 8 || length > 64) {

        showStatus("Password length must be between 8 and 64.", "error");

        return;

    }


    // Validate character selection

    if (selectedSets.length === 0) {

        showStatus("Select at least one character type.", "error");

        passwordInput.value = "";

        passwordInput.type = "password";

        checkPasswordStrength("");

        return;

    }


    // Validate selected character sets

    if (selectedSets.length > length) {

        showStatus("Password length is too short for selected options.", "error");

        return;

    }


    try {

        const passwordCharacters = [];


        // Add one character from each selected set

        selectedSets.forEach(set => {

            const randomIndex = secureRandomInt(set.length);

            passwordCharacters.push(set[randomIndex]);

        });


        // Fill remaining positions

        while (passwordCharacters.length < length) {

            const randomIndex = secureRandomInt(characterPool.length);

            passwordCharacters.push(characterPool[randomIndex]);

        }


        // Secure shuffle

        secureShuffle(passwordCharacters);


        // Create password

        const password = passwordCharacters.join("");


        // Display password

        passwordInput.value = password;

        passwordInput.type = "text";


        // Update password strength

        checkPasswordStrength(password);


        // Update eye icon

        const toggleIcon = document.querySelector("#togglePassword i");

        if (toggleIcon) {

            toggleIcon.className = "fa-solid fa-eye-slash";

        }


        // Password animation

        const passwordDisplay = document.querySelector(".password-display");

        passwordDisplay.classList.remove("animate-password");

        void passwordDisplay.offsetWidth;

        passwordDisplay.classList.add("animate-password");


        // Button animation

        generateButton.classList.remove("animate-button");

        void generateButton.offsetWidth;

        generateButton.classList.add("animate-button");


        // Success notification

        showStatus("Secure password generated successfully!", "success");


    } catch (error) {

        passwordInput.value = "";

        checkPasswordStrength("");

        console.error("Password generation failed:", error);

        showStatus("Password generation failed. Please try again.", "error");

    }

}


/* =====================================
   PASSWORD LENGTH DISPLAY
===================================== */

passwordLength.addEventListener("input", function () {

    lengthValue.textContent = this.value;

    lengthValue.setAttribute("aria-label", `${this.value} characters`);

});

/* =====================================
   8. GENERATE BUTTON EVENT
===================================== */

generateButton.addEventListener("click", generatePassword);



/* =====================================
   PASSWORD VISIBILITY TOGGLE
===================================== */

const togglePassword = document.getElementById("togglePassword");

togglePassword.addEventListener("click", function () {

    const icon = this.querySelector("i");

    if (passwordInput.type === "password") {

        passwordInput.type = "text";

        icon.className = "fa-solid fa-eye-slash";

        this.setAttribute("aria-label", "Hide password");

    } else {

        passwordInput.type = "password";

        icon.className = "fa-solid fa-eye";

        this.setAttribute("aria-label", "Show password");

    }

});



/* =====================================
   PASSWORD SECURITY CHECKER
===================================== */

// Common weak passwords
const commonPasswords = [
    "password",
    "password123",
    "12345678",
    "123456789",
    "qwerty123",
    "admin123",
    "welcome123",
    "iloveyou",
    "letmein",
    "abc123"
];


// Update individual security checklist item

function updateSecurityCheck(id, passed) {

    const element = document.getElementById(id);

    if (!element) return;

    const icon = element.querySelector("i");

    element.classList.remove("passed", "failed", "updated");

    // Restart animation
    void element.offsetWidth;

    element.classList.add("updated");

    if (passed) {

        element.classList.add("passed");

        icon.className = "fa-solid fa-circle-check";

    } else {

        element.classList.add("failed");

        icon.className = "fa-solid fa-circle-xmark";

    }

}


// Main strength checker

function checkPasswordStrength(password) {

    const strengthText = document.getElementById("strengthText");

    const strengthProgress = document.getElementById("strengthProgress");


    // Empty password handling

    if (!password) {

        strengthText.textContent = "Not generated";

        strengthProgress.style.width = "0%";

        ["checkLength", "checkLetters", "checkNumbers",
         "checkSymbols", "checkPatterns"].forEach(id => {

            updateSecurityCheck(id, false);

        });

        return;

    }


    // Security checks

    const hasMinimumLength = password.length >= 8;

    const hasUppercase = /[A-Z]/.test(password);

    const hasLowercase = /[a-z]/.test(password);

    const hasNumbers = /[0-9]/.test(password);

    const hasSymbols = /[^A-Za-z0-9]/.test(password);


    // Detect common passwords

    const normalizedPassword = password.toLowerCase();

    const isCommonPassword =
        commonPasswords.includes(normalizedPassword);


    // Detect repeated characters

    const hasRepeatedCharacters =
        /(.)\1{3,}/.test(password);


    // Detect common sequences

    const hasSequentialPattern =
        /1234|2345|3456|4567|5678|6789|abcd|bcde|cdef|qwerty/i.test(password);


    // Check common weaknesses

    const noCommonPatterns =
        !isCommonPassword &&
        !hasRepeatedCharacters &&
        !hasSequentialPattern;


    // Update checklist

    updateSecurityCheck("checkLength", hasMinimumLength);

    updateSecurityCheck(
        "checkLetters",
        hasUppercase && hasLowercase
    );

    updateSecurityCheck("checkNumbers", hasNumbers);

    updateSecurityCheck("checkSymbols", hasSymbols);

    updateSecurityCheck("checkPatterns", noCommonPatterns);


    // Calculate strength score

    let score = 0;

    if (password.length >= 8) score++;

    if (password.length >= 12) score++;

    if (password.length >= 16) score++;

    if (hasUppercase) score++;

    if (hasLowercase) score++;

    if (hasNumbers) score++;

    if (hasSymbols) score++;

    if (noCommonPatterns) score++;


    // Determine strength

    let strength;
    let percentage;
    let color;

    if (isCommonPassword || hasRepeatedCharacters || hasSequentialPattern) {

        strength = "Weak";
        percentage = 25;
        color = "#ef4444";

    } else if (score <= 3) {

        strength = "Weak";
        percentage = 25;
        color = "#ef4444";

    } else if (score <= 5) {

        strength = "Medium";
        percentage = 50;
        color = "#f59e0b";

    } else if (score <= 6) {

        strength = "Strong";
        percentage = 75;
        color = "#3b82f6";

    } else {

        strength = "Very Strong";
        percentage = 100;
        color = "#22c55e";

    }


    // Update strength UI

    strengthText.textContent = strength;

    strengthText.style.color = color;

    strengthProgress.style.width = percentage + "%";

    strengthProgress.style.backgroundColor = color;

}




/* =====================================
   COPY PASSWORD FUNCTIONALITY
===================================== */

const copyPasswordButton = document.getElementById("copyPassword");

copyPasswordButton.addEventListener("click", async function () {

    const password = passwordInput.value;

    // Check if password exists
    if (!password) {
        alert("Please generate a password first!");
        return;
    }

    try {

        // Copy password to clipboard
        await navigator.clipboard.writeText(password);

        // Change copy icon
        const icon = this.querySelector("i");

        icon.className = "fa-solid fa-check";

        this.title = "Password copied!";
        this.setAttribute("aria-label", "Password copied!");

        // Success animation
        this.classList.add("copy-success");

        // Reset icon after 2 seconds
        setTimeout(() => {

            icon.className = "fa-regular fa-copy";

            this.title = "Copy password";
            this.setAttribute("aria-label", "Copy password");

            this.classList.remove("copy-success");

        }, 2000);

    } catch (error) {

        console.error("Clipboard error:", error);

        alert("Unable to copy password. Please check clipboard permissions.");

    }

});
