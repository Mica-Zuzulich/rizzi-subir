document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('contactForm');
    // Obtenemos el nuevo contenedor para los mensajes globales
    const messageContainer = document.getElementById('form-message'); 
    
    if (!form) return;

    const fields = {
        nombre: form.querySelector('input[name="nombre"]'),
        correo: form.querySelector('input[name="correo"]'),
        telefono: form.querySelector('input[name="telefono"]'),
        pais: form.querySelector('input[name="pais"]'),
    };

    // Mensajes de error debajo de los inputs
    Object.values(fields).forEach(field => {
        const errorEl = document.createElement('div');
        errorEl.className = 'error-message';
        // Estilo básico para el mensaje de error debajo del campo
        errorEl.style.color = '#dc3545'; 
        errorEl.style.fontSize = '0.85em';
        errorEl.style.marginTop = '5px';
        field.insertAdjacentElement('afterend', errorEl);
    });

    // Inicializar intlTelInput
    const iti = window.intlTelInput(fields.telefono, {
        initialCountry: "ar",
        preferredCountries: ["ar", "us", "es", "mx"],
        utilsScript: "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/17.0.19/js/utils.js"
    });

    form.addEventListener('submit', async function (e) {
        e.preventDefault();
        let valid = true;

        // Resetear errores y mensajes globales
        messageContainer.textContent = '';
        Object.values(fields).forEach(field => {
            field.classList.remove('error', 'valid');
            field.nextElementSibling.textContent = '';
        });

        // ==========================================================
        // VALIDACIONES EXISTENTES (Nombre, Correo, Teléfono)
        // ==========================================================

        // Validar nombre
        if (!fields.nombre.value.trim()) {
            valid = false;
            fields.nombre.classList.add('error');
            fields.nombre.nextElementSibling.textContent = 'El nombre es obligatorio.';
        } else {
            fields.nombre.classList.add('valid');
        }
        
        // Validar pais
        if (!fields.pais.value.trim()) {
            valid = false;
            fields.pais.classList.add('error');
            fields.pais.nextElementSibling.textContent = 'El pais es obligatorio.';
        } else {
            fields.pais.classList.add('valid');
        }

        // Validar correo
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!fields.correo.value.trim()) {
            valid = false;
            fields.correo.classList.add('error');
            fields.correo.nextElementSibling.textContent = 'El correo es obligatorio.';
        } else if (!emailRegex.test(fields.correo.value.trim())) {
            valid = false;
            fields.correo.classList.add('error');
            fields.correo.nextElementSibling.textContent = 'El correo no es válido.';
        } else {
            fields.correo.classList.add('valid');
        }

        // Validar teléfono
        if (!iti.isValidNumber()) {
            valid = false;
            fields.telefono.classList.add('error');
            fields.telefono.nextElementSibling.textContent = 'Ingrese un número de teléfono válido.';
        } else {
            fields.telefono.classList.add('valid');
            fields.telefono.value = iti.getNumber(); // formato internacional
        }

        // Validar reCAPTCHA
        const captchaResponse = (typeof grecaptcha !== "undefined") ? grecaptcha.getResponse() : "";
        if (!captchaResponse) {
            valid = false;
            // Usamos el contenedor de mensajes para el captcha en lugar del alert()
            messageContainer.textContent = "Por favor, completá la verificación de captcha.";
            messageContainer.style.color = '#dc3545';
        }

        if (!valid) return;
        
        // Muestra mensaje de "Enviando..."
        messageContainer.textContent = 'Enviando mensaje...';
        messageContainer.style.color = '#007bff'; // Azul

        // ==========================================================
        // ENVÍO AJAX CORREGIDO
        // ==========================================================
        const formData = new FormData(form);
        try {
            const res = await fetch(form.action, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            // Reemplazamos el alert() por la actualización del div
            if (data.success) {
                // Éxito: Muestra mensaje verde, limpia formulario y captcha
                messageContainer.textContent = '✅ ' + data.message;
                messageContainer.style.color = '#28a745'; 
                form.reset();
                grecaptcha.reset();
            } else {
                // Error de servidor (validación PHP o captcha fallido)
                messageContainer.textContent = '⚠️ ' + data.message;
                messageContainer.style.color = '#dc3545'; 
                grecaptcha.reset();
            }
        } catch (err) {
            // Error de conexión
            console.error(err);
            messageContainer.textContent = "❌ Error de conexión al servidor. Intenta nuevamente.";
            messageContainer.style.color = '#dc3545';
        }
    });
});