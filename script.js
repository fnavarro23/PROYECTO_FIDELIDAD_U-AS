// ⚠️ PEGA AQUÍ TU URL DE LA NUEVA VERSIÓN DE APPS SCRIPT
const URL_API = "https://script.google.com/macros/s/AKfycbyz5N0LzXB9Hx0pf0Z91_mfjMmmNnIjeVmrCOHdA6eBhtofmypanUZ2W801nyRn5Y6U/exec";

const urlParams = new URLSearchParams(window.location.search);
let clientId = urlParams.get('id');
let sellosActuales = 0;

const heartPath = "M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z";

async function init() {
    if (!clientId) {
        document.getElementById('home-panel').style.display = 'block';
        return; 
    }

    toggleLoader(true);
    try {
        const response = await fetch(`${URL_API}?id=${clientId}`);
        const data = await response.json();

        if (data.error) {
            alert(data.error);
            goToHome(); 
        } else {
            document.getElementById('ui-client-name').innerText = data.cliente.nombre;
            sellosActuales = Number(data.cliente.sellos);
            
            document.getElementById('card-ui').style.display = 'flex';
            document.getElementById('card-controls').style.display = 'flex';
            
            renderHearts();
        }
    } catch (error) {
        alert("Error de conexión");
        goToHome();
    } finally {
        toggleLoader(false);
    }
}

function renderHearts() {
    const container = document.getElementById('hearts-container');
    container.innerHTML = '';

    for (let i = 1; i <= 5; i++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'heart-wrapper';

        const svgClass = i <= sellosActuales ? 'heart-svg filled' : 'heart-svg empty';
        let innerHtml = `<svg class="${svgClass}" viewBox="0 0 24 24"><path d="${heartPath}"/></svg>`;
        
        if (i === 5 && sellosActuales < 5) {
            innerHtml += `<div class="gift-icon">🏷️</div>`;
        }

        wrapper.innerHTML = innerHtml;
        container.appendChild(wrapper);
    }

    if (sellosActuales >= 5) {
        setTimeout(() => alert("¡Clienta lista para canjear su 50% de Descuento! 🎉"), 500);
    }
}

function toggleLoader(show) {
    document.getElementById('loader').style.display = show ? 'block' : 'none';
    const botones = document.querySelectorAll('.btn');
    botones.forEach(btn => btn.disabled = show);
}

function openModal(type) {
    document.getElementById(`modal-${type}`).classList.add('active');
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(m => m.classList.remove('active'));
    document.querySelectorAll('input[type="password"], input[type="tel"], input[type="text"]').forEach(i => i.value = '');
}

function searchClient() {
    const idBruto = document.getElementById('search-id').value;
    const idLimpio = idBruto.replace(/\D/g, ''); 
    
    if(!idLimpio) return alert("Por favor, ingresa un número de teléfono válido.");
    window.location.href = `?id=${idLimpio}`;
}

function goToHome() {
    window.location.href = window.location.pathname;
}

async function doAction(action) {
    let body = { action: action };

    if (action === 'register') {
        const idBruto = document.getElementById('reg-id').value;
        body.id = idBruto.replace(/\D/g, ''); 
        body.nombre = document.getElementById('reg-name').value.trim();
        body.pin = document.getElementById('pin-register').value;
        
        if (!body.id || !body.nombre || !body.pin) return alert("Llena todos los campos");
    } else {
        body.id = clientId;
        body.pin = document.getElementById('pin-admin').value;
        if (!body.pin) return alert("Ingresa el PIN Secreto");
    }

    closeModals();
    toggleLoader(true);
    document.getElementById('card-ui').style.display = 'none';
    document.getElementById('card-controls').style.display = 'none';

    try {
        const response = await fetch(URL_API, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain' },
            body: JSON.stringify(body)
        });
        
        const data = await response.json();

        if (data.error) {
            alert(data.error);
            document.getElementById('card-ui').style.display = 'flex';
            document.getElementById('card-controls').style.display = 'flex';
        } else {
            alert(data.mensaje);
            if (action === 'register') {
                window.location.href = `?id=${body.id}`;
            } else {
                sellosActuales = Number(data.sellos);
                document.getElementById('card-ui').style.display = 'flex';
                document.getElementById('card-controls').style.display = 'flex';
                renderHearts();
            }
        }
    } catch (error) {
        alert("Error de red");
        document.getElementById('card-ui').style.display = 'flex';
        document.getElementById('card-controls').style.display = 'flex';
    } finally {
        toggleLoader(false);
    }
}

init();