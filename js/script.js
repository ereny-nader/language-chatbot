// ================================
// 1. SHARED FUNCTIONS
// ================================
const ROLE_PAGES = {
    student: "../student/dashboard.html",
    tutor:   "../tutor/index.html",
    admin:   "../admin/Admindashboard.html"
};


function getHomePage(role) {
    return ROLE_PAGES[role] || "../home/profile.html";
}
// Update the copyright year on all pages.
const yearElement = document.getElementById("current-year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}

// Display a message inside a form.
function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = "form-message " + type;
}

// Get registered demo accounts from localStorage.
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem("linguaflow_users")) || [];
    } catch {
        return [];
    }
}

// Get the currently logged-in demo user.
function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("linguaflow_current_user"));
    } catch {
        return null;
    }
}

// Save the current demo user.
function setCurrentUser(user) {
    localStorage.setItem("linguaflow_current_user", JSON.stringify(user));

    // Also save the short version that auth.js reads (no password).
    localStorage.setItem("user", JSON.stringify({
        id: user.id,
        name: user.name,
        role: user.role
    }));
}


// ================================
// 2. SIGN UP
// ================================

const signupForm = document.getElementById("signup-form");

if (signupForm) {
    signupForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("signup-name").value.trim();
        const email = document.getElementById("signup-email").value.trim().toLowerCase();
        const password = document.getElementById("signup-password").value;
        const confirmPassword = document.getElementById("confirm-password").value;
        const role = document.getElementById("signup-role").value;

        const message = document.getElementById("signup-message");

        if (!name || !email || !password || !confirmPassword) {
            showMessage(message, "Please complete all required fields.", "error");
            return;
        }

        if (password.length < 6) {
            showMessage(message, "Password must contain at least 6 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", "error");
            return;
        }

        const users = getUsers();

        const existingUser = getAllUsers().find(function (user) {
    return user.email === email;
});

        if (existingUser) {
            showMessage(message, "An account with this email already exists.", "error");
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password,
            role: role,
            preferredLanguage: "English",
            learningGoal: "Conversation"
        };

        users.push(newUser);

        localStorage.setItem("linguaflow_users", JSON.stringify(users));

        // Automatically log in the newly registered demo account.
        setCurrentUser(newUser);

        showMessage(
            message,
            "Account created successfully! Redirecting to your profile...",
            "success"
        );

        setTimeout(function () {
            window.location.href = "../home/profile.html";
        }, 1200);
    });
}


// ================================
// 3. LOGIN
// ================================

const loginForm = document.getElementById("login-form");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("login-email").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;
        const message = document.getElementById("login-message");

        // Signed-up accounts plus the demo accounts from data.js (if loaded).
        const demoUsers = typeof USERS !== "undefined" ? USERS : [];
        const users = getUsers().concat(demoUsers);

        const user = users.find(function (account) {
            return account.email === email && account.password === password;
        });

        if (!user) {
            showMessage(
                message,
                "Invalid email or password. Please register first or check your details.",
                "error"
            );
            return;
        }

        setCurrentUser(user);

        showMessage(message, "Login successful! Redirecting...", "success");

        setTimeout(function () {
            window.location.href = getHomePage(user.role);
        }, 1000);
    });
}
// Signed-up accounts plus the fixed demo accounts from data.js (if loaded).
function getAllUsers() {
    const demoUsers = typeof USERS !== "undefined" ? USERS : [];
    return getUsers().concat(demoUsers);
}
function showMessage(element, message, type) {
    if (!element) {
        alert(message);
        return;
    }

    element.textContent = message;
    element.className = "form-message " + type;
}

// ================================
// 4. PROFILE PAGE
// ================================

const profileForm = document.getElementById("profile-form");

if (profileForm) {
    const currentUser = getCurrentUser();

    const profileMessage = document.getElementById("profile-message");

    if (!currentUser) {
        document.getElementById("profile-heading").textContent = "Welcome to LinguaFlow";

        showMessage(
            profileMessage,
            "Please log in to view your profile.",
            "error"
        );

        profileForm.hidden = true;
    } else {
        // Display the current user's information.
        const role = currentUser.role || "student";

        document.getElementById("profile-heading").textContent =
            currentUser.name + "'s Profile";

        document.getElementById("profile-avatar").textContent =
            currentUser.name.charAt(0).toUpperCase();

        document.getElementById("profile-name").value = currentUser.name;
        document.getElementById("profile-email").value = currentUser.email;

        document.getElementById("profile-role").value =
            role.charAt(0).toUpperCase() + role.slice(1);

        document.getElementById("preferred-language").value =
            currentUser.preferredLanguage || "English";

        document.getElementById("learning-goal").value =
            currentUser.learningGoal || "Conversation";

        // Save profile changes.
        profileForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const updatedName =
                document.getElementById("profile-name").value.trim();

            const preferredLanguage =
                document.getElementById("preferred-language").value;

            const learningGoal =
                document.getElementById("learning-goal").value;

            if (!updatedName) {
                showMessage(
                    profileMessage,
                    "Please enter your name.",
                    "error"
                );
                return;
            }

            const updatedUser = {
                ...currentUser,
                name: updatedName,
                preferredLanguage: preferredLanguage,
                learningGoal: learningGoal
            };

            // Update the current session.
            setCurrentUser(updatedUser);

            // Update the saved demo account.
            const users = getUsers();

            const userIndex = users.findIndex(function (user) {
                return user.email === currentUser.email;
            });

            if (userIndex !== -1) {
                users[userIndex] = updatedUser;

                localStorage.setItem(
                    "linguaflow_users",
                    JSON.stringify(users)
                );
            }

            showMessage(
                profileMessage,
                "Your profile has been updated successfully!",
                "success"
            );

            document.getElementById("profile-heading").textContent =
                updatedName + "'s Profile";

            document.getElementById("profile-avatar").textContent =
                updatedName.charAt(0).toUpperCase();
        });
    }
}


// ================================
// 5. LOGOUT
// ================================

const logoutLink = document.getElementById("logout-link");

if (logoutLink) {
    logoutLink.addEventListener("click", function (event) {
        event.preventDefault();

        
        localStorage.removeItem("linguaflow_current_user");
        localStorage.removeItem("user");

        window.location.href = "../home/Home.html";
    });
}