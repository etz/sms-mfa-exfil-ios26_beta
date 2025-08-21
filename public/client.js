document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const phoneForm = document.getElementById('phone-form');
    const verificationForm = document.getElementById('verification-form');
    const successMessage = document.getElementById('success-message');
    const phoneNumberForm = document.getElementById('phoneNumberForm');
    const verificationCodeForm = document.getElementById('verificationForm');
    const startOverButton = document.getElementById('startOver');
    
    // Store the phone number for later use
    let currentPhoneNumber = '';

    // Phone number form submission
    phoneNumberForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const phoneNumber = document.getElementById('phoneNumber').value.trim();
        
        if (!isValidPhoneNumber(phoneNumber)) {
            showError(phoneNumberForm, 'Please enter a valid phone number');
            return;
        }
        
        // Store the phone number
        currentPhoneNumber = phoneNumber;
        
        try {
            // Send the phone number to the server
            const response = await fetch('/api/start-challenge', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ phoneNumber })
            });
            
            if (response.ok) {
                // Show the verification form
                phoneForm.classList.add('hidden');
                verificationForm.classList.remove('hidden');
            } else {
                const data = await response.json();
                showError(phoneNumberForm, data.message || 'An error occurred. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            showError(phoneNumberForm, 'Network error. Please try again.');
        }
    });

    // Verification code form submission
    verificationCodeForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const verificationCode = document.getElementById('verificationCode').value.trim();
        
        if (!isValidVerificationCode(verificationCode)) {
            showError(verificationCodeForm, 'Please enter a valid verification code');
            return;
        }
        
        try {
            // Send the verification code to the server
            const response = await fetch('/api/verify-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    phoneNumber: currentPhoneNumber,
                    verificationCode 
                })
            });
            
            if (response.ok) {
                // Show the success message
                verificationForm.classList.add('hidden');
                successMessage.classList.remove('hidden');
            } else {
                const data = await response.json();
                showError(verificationCodeForm, data.message || 'Invalid verification code. Please try again.');
            }
        } catch (error) {
            console.error('Error:', error);
            showError(verificationCodeForm, 'Network error. Please try again.');
        }
    });

    // Start over button
    startOverButton.addEventListener('click', () => {
        // Reset forms
        phoneNumberForm.reset();
        verificationCodeForm.reset();
        
        // Clear any error messages
        clearErrors();
        
        // Show the phone form again
        successMessage.classList.add('hidden');
        phoneForm.classList.remove('hidden');
        
        // Clear the stored phone number
        currentPhoneNumber = '';
    });

    // Validation functions
    function isValidPhoneNumber(phoneNumber) {
        // Basic validation - can be enhanced based on requirements
        return /^\d{10,15}$/.test(phoneNumber.replace(/[\s()-]/g, ''));
    }

    function isValidVerificationCode(code) {
        // Accept 1-20 alphanumeric characters
        return /^[a-zA-Z0-9]{1,20}$/.test(code);
    }

    // Error handling functions
    function showError(form, message) {
        clearErrors();
        
        const errorElement = document.createElement('div');
        errorElement.className = 'error';
        errorElement.textContent = message;
        
        form.appendChild(errorElement);
    }

    function clearErrors() {
        const errors = document.querySelectorAll('.error');
        errors.forEach(error => error.remove());
    }
});