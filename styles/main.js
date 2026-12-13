document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", () => {
    const isEnglish = document.documentElement.lang === "en";
    const typewriter = document.getElementById("typewriter");
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (typewriter) {
        if (prefersReducedMotion) {
            typewriter.textContent = isEnglish ? "> Game Developer" : "> Desarrollador de videojuegos";
        } else {
            const roles = isEnglish
                ? ["C++ / C# Developer", "Gameplay Programmer", "Graphics Programmer", "Game Systems Developer"]
                : ["Desarrollador C++ / C#", "Programador de Gameplay", "Programador gráfico", "Desarrollador de Sistemas"];
            let roleIndex = 0;
            let letterIndex = 0;
            let deleting = false;

            const type = () => {
                const role = roles[roleIndex];
                letterIndex += deleting ? -1 : 1;
                typewriter.textContent = `> ${role.slice(0, letterIndex)}${letterIndex <= role.length ? "_" : ""}`;

                let delay = deleting ? 45 : 85;
                if (!deleting && letterIndex === role.length) {
                    deleting = true;
                    delay = 1800;
                } else if (deleting && letterIndex === 0) {
                    deleting = false;
                    roleIndex = (roleIndex + 1) % roles.length;
                    delay = 350;
                }
                window.setTimeout(type, delay);
            };

            type();
        }
    }

    const hiddenElements = document.querySelectorAll(".hidden");
    if (!("IntersectionObserver" in window) || prefersReducedMotion) {
        hiddenElements.forEach((element) => element.classList.add("show"));
    } else {
        const observer = new IntersectionObserver((entries, currentObserver) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("show");
                    currentObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        hiddenElements.forEach((element) => observer.observe(element));
    }
});

const form = document.getElementById("my-form");

if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const status = document.getElementById("status");
        const submitButton = form.querySelector("[type=submit]");
        const isEnglish = document.documentElement.lang === "en";
        const messages = isEnglish
            ? { success: "Message sent successfully.", error: "There was a problem sending your message.", connection: "Connection error. Please try again." }
            : { success: "Mensaje enviado correctamente.", error: "Hubo un problema al enviar tu mensaje.", connection: "Error de conexión. Inténtalo de nuevo." };

        if (!status) return;
        status.textContent = "";
        status.classList.remove("success", "error");
        if (submitButton) submitButton.disabled = true;

        try {
            const response = await fetch(form.action, {
                method: form.method,
                body: new FormData(form),
                headers: { Accept: "application/json" }
            });

            if (response.ok) {
                status.textContent = messages.success;
                status.classList.add("success");
                form.reset();
                return;
            }

            let errorMessage = messages.error;
            try {
                const result = await response.json();
                if (Array.isArray(result.errors) && result.errors.length) {
                    errorMessage = result.errors.map((error) => error.message).filter(Boolean).join(" ") || messages.error;
                }
            } catch {
                // Use the localized fallback when the service response is not JSON.
            }
            status.textContent = errorMessage;
            status.classList.add("error");
        } catch {
            status.textContent = messages.connection;
            status.classList.add("error");
        } finally {
            if (submitButton) submitButton.disabled = false;
        }
    });
}
