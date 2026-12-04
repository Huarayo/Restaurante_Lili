//Scripts específicos si una pagina tien logica única

//=============================
// MOSTRAR MENU CARTA
//=============================

const WHATSAPP = "542614717613";

 
// const CSV_URL_SERVER = '/api/menu';
// const PROMO_CSV_URL_SERVER = '/api/promos'
const CSV_URL_SERVER = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRMnvIh0AutmOpCQtpsMYBlRcJVv092NOyEjaR0O_-IsHJbXRKH14w2NKlCNee9Ew/pub?gid=675662883&single=true&output=csv';
const PROMO_CSV_URL_SERVER = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRMnvIh0AutmOpCQtpsMYBlRcJVv092NOyEjaR0O_-IsHJbXRKH14w2NKlCNee9Ew/pub?gid=58940433&single=true&output=csv';

const CACHE_KEY = 'menu_cache';

const cart = {};
const catalogo = {};

//Separador de miles como en argentina
const fmt = n => "$" + n.toLocaleString('es-AR')


// =====================================
// HORARIOS DE ATENCIÓN (compartidos por hero y contacto)
// =====================================
// 0=domingo ... 6=sábado | null = cerrado ese día
// Valores en minutos desde el inicio del día:
//   19:00 = 19*60 = 1140
//   00:30 del día siguiente = 24*60 + 30 = 1470
// =====================================
// HORARIOS DE ATENCIÓN (compartidos por hero y contacto)
// =====================================
// 0=domingo ... 6=sábado | null = cerrado ese día
// Ahora soporta MÚLTIPLES turnos por día (array de horarios)
// Valores en minutos desde el inicio del día:
//   11:30 = 11*60 + 30 = 690
//   15:00 = 15*60 = 900
//   19:30 = 19*60 + 30 = 1170
//   00:00 = 24*60 = 1440

const HORARIOS_SEMANA = {
    0: null ,// Domingo cerrado
    1: null,  // Lunes cerrado
    2: [  // Martes
        { abre: 11 * 60 + 30, cierra: 15 * 60 },      // 11:30 - 15:00
        { abre: 19 * 60 + 30, cierra: 24 * 60 }       // 19:30 - 00:00
    ],
    3: [  // Miércoles
        { abre: 11 * 60 + 30, cierra: 15 * 60 },
        { abre: 19 * 60 + 30, cierra: 24 * 60 }
    ],
    4: [  // Jueves
        { abre: 11 * 60 + 30, cierra: 15 * 60 },
        { abre: 19 * 60 + 30, cierra: 24 * 60 }
    ],
    5: [  // Viernes
        { abre: 11 * 60 + 30, cierra: 15 * 60 },
        { abre: 19 * 60 + 30, cierra: 24 * 60 }
    ],
    6: [  // Sábado
        { abre: 11 * 60 + 30, cierra: 15 * 60 },
        { abre: 19 * 60 + 30, cierra: 24 * 60 }
    ]
};

const NOMBRES_DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIRECCION_RESTAURANTE = "Severo del Castillo 4297";

// Convierte minutos a formato "HH:MM" (ej: 690 → "11:30")
function fmtHora(mins) {
    const h = Math.floor((mins % (24 * 60)) / 60);
    const m = mins % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// ¿Estamos abiertos AHORA? (maneja múltiples turnos y cierre pasada medianoche)
function estaAbiertoAhora() {
    const ahora = new Date();
    const diaSemana = ahora.getDay();
    const horariosDia = HORARIOS_SEMANA[diaSemana];

    if (!horariosDia) {
        return { abierto: false, horario: null, dia: diaSemana };
    }

    const minAhora = ahora.getHours() * 60 + ahora.getMinutes();

    // Verificar cada turno del día
    for (const turno of horariosDia) {
        const cruzaMedianoche = turno.cierra > 24 * 60;
        const cierraNormalizado = cruzaMedianoche ? turno.cierra - 24 * 60 : turno.cierra;

        let abierto;
        if (cruzaMedianoche) {
            abierto = minAhora >= turno.abre || minAhora <= cierraNormalizado;
        } else {
            abierto = minAhora >= turno.abre && minAhora <= turno.cierra;
        }

        if (abierto) {
            return { abierto: true, horario: turno, dia: diaSemana };
        }
    }

    // Si no está en ningún turno, buscar el próximo turno de hoy
    const proximoTurno = horariosDia.find(t => t.abre > minAhora);
    
    return { 
        abierto: false, 
        horario: proximoTurno || horariosDia[0], 
        dia: diaSemana 
    };
}


//=============================
// MENU HAMBURGUESA
//=============================
//=============================
// MENU HAMBURGUESA
//=============================

const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const nav = document.querySelector('.nav');
const navOverlay = document.getElementById('navOverlay');

// Toggle del menú hamburguesa
navToggle.addEventListener('click', function(e) {
    e.preventDefault();
    e.stopPropagation();
    
    const isOpen = navLinks.classList.contains('open');
    
    if (isOpen) {
        cerrarMenuMobile();
    } else {
        abrirMenuMobile();
    }
});

// Abrir menú
function abrirMenuMobile() {
    navToggle.classList.add('active');
    navLinks.classList.add('open');
    navOverlay.classList.add('show');
    document.body.classList.add('no-scroll');

     // Detectar sección actual cuando se abre el menú
    detectarSeccionActiva();
}

// Cerrar menú
function cerrarMenuMobile() {
    navToggle.classList.remove('active');
    navLinks.classList.remove('open');
    navOverlay.classList.remove('show');
    document.body.classList.remove('no-scroll');
}

// Cerrar al hacer click en el overlay
navOverlay.addEventListener('click', cerrarMenuMobile);

// Cerrar al hacer click en un link del menú
document.querySelectorAll('.nav-link').forEach(function(link) {
    link.addEventListener('click', function() {
        cerrarMenuMobile();
        // No prevenimos el default para que el anchor funcione
    });
});

// Cerrar con tecla ESC
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        cerrarMenuMobile();
    }
});

// Efecto scroll: nav compacto al bajar
window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);

    detectarSeccionActiva();
});

// Detectar qué sección está visible y marcar el link correspondiente
function detectarSeccionActiva() {
    const secciones = document.querySelectorAll('section[id], .hero[id]');
    const links = document.querySelectorAll('.nav-link');
    
    // Offset para considerar el navbar sticky (ajustar según la altura de tu nav)
    const offset = 150;
    
    let seccionActual = '';
    
    secciones.forEach(seccion => {
        const seccionTop = seccion.offsetTop;
        const seccionHeight = seccion.clientHeight;
        
        // Si el scroll está dentro de esta sección
        if (window.scrollY >= (seccionTop - offset) && 
            window.scrollY < (seccionTop + seccionHeight - offset)) {
            seccionActual = seccion.getAttribute('id');
        }
    });
    
    // Actualizar clases active
    links.forEach(link => {
        link.classList.remove('nav-link--active');
        
        const href = link.getAttribute('href');
        if (href === `#${seccionActual}`) {
            link.classList.add('nav-link--active');
        }
    });
}

// Detectar sección activa al cargar
detectarSeccionActiva();

//============================
//HORARIO ABIERTO (HERO + CONTACTO)
//============================
// Actualiza el badge del HERO (arriba)
function actualizarEstado() {
    const badge = document.getElementById('restaurantStatus');
    if (!badge) return;

    const textoEstado = badge.querySelector('.status-text');
    const indicator = badge.querySelector('.status-indicator');
    const divider = badge.querySelector('.status-divider');
    const deliveryTime = badge.querySelector('.delivery-time');

    const { abierto, horario } = estaAbiertoAhora();

    if (abierto) {
        textoEstado.textContent = "Abierto ahora";
        indicator.classList.remove('cerrado');
        indicator.classList.add('abierto');
        indicator.style.animation = ''; // reactiva la animación CSS
        
        // Mostrar horario actual
        if (horario && deliveryTime) {
            deliveryTime.textContent = `Hasta ${fmtHora(horario.cierra)}`;
        }
    } else {
        textoEstado.textContent = "Cerrado";
        indicator.classList.remove('abierto');
        indicator.classList.add('cerrado');
        indicator.style.animation = 'none'; // detiene el pulso
        
        // Mostrar próxima apertura
        if (horario && deliveryTime) {
            deliveryTime.textContent = `Abre a las ${fmtHora(horario.abre)}`;
        }
    }
}

// Actualiza el badge de la sección CONTACTO (más detallado)
function actualizarEstadoContacto() {
    const badge = document.getElementById('estadoBadge');
    const texto = document.getElementById('estadoTexto');
    if (!badge || !texto) return;

    const { abierto, horario } = estaAbiertoAhora();

    if (!horario) {
        badge.className = 'estado cerrado';
        texto.textContent = 'Cerrado hoy';
    } else if (abierto) {
        badge.className = 'estado abierto';
        texto.textContent = 'Abierto ahora';
    } else {
        badge.className = 'estado cerrado';
        texto.textContent = `Cerrado — abre a las ${fmtHora(horario.abre)}`;
    }
}

// Pinta la lista de horarios de la semana en contacto
function pintarHorariosContacto() {
    const horarioHoyEl = document.getElementById('horarioHoy');
    const listaEl = document.getElementById('horarioLista');
    if (!horarioHoyEl || !listaEl) return;

    const diaHoy = new Date().getDay();
    const hHoy = HORARIOS_SEMANA[diaHoy];

    // Mostrar horarios de hoy
    if (!hHoy) {
        horarioHoyEl.textContent = 'Hoy: cerrado';
    } else {
        const turnosHoy = hHoy.map(t => `${fmtHora(t.abre)} a ${fmtHora(t.cierra)}`).join(' y ');
        horarioHoyEl.textContent = `Hoy: ${turnosHoy}`;
    }

    // Lista completa de la semana
    listaEl.innerHTML = Object.keys(HORARIOS_SEMANA).map(dia => {
        const horarios = HORARIOS_SEMANA[dia];
        const esHoy = parseInt(dia) === diaHoy;
        
        let horarioTexto = 'Cerrado';
        if (horarios) {
            horarioTexto = horarios.map(t => `${fmtHora(t.abre)}–${fmtHora(t.cierra)}`).join(' | ');
        }
        
        return `<div class="horario-fila ${esHoy ? 'hoy' : ''}">
            <span>${NOMBRES_DIAS[dia]}</span>
            <span>${horarioTexto}</span>
        </div>`;
    }).join('');
}

// Inicializa toda la sección contacto
function initContacto() {
    const toggleBtn = document.getElementById('toggleHorario');
    const lista = document.getElementById('horarioLista');
    if (toggleBtn && lista) {
        toggleBtn.onclick = function () {
            lista.classList.toggle('show');
            this.textContent = lista.classList.contains('show')
                ? 'Ocultar horarios ▴'
                : 'Ver todos los horarios ▾';
        };
    }

    const btnWa = document.getElementById('btnWa');
    if (btnWa) {
        btnWa.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hola! Quiero hacer un pedido')}`;
    }

    const btnLlegar = document.getElementById('btnLlegar');
    if (btnLlegar) {
        btnLlegar.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(DIRECCION_RESTAURANTE)}`;
    }

    const btnCopiar = document.getElementById('copiarDireccion');
    if (btnCopiar) {
        btnCopiar.onclick = function () {
            navigator.clipboard.writeText(DIRECCION_RESTAURANTE).then(() => {
                const toast = document.getElementById('toastContacto');
                if (toast) {
                    toast.classList.add('show');
                    setTimeout(() => toast.classList.remove('show'), 2000);
                }
            });
        };
    }

    actualizarEstadoContacto();
    pintarHorariosContacto();
}

// Ejecución inicial
actualizarEstado();
if (document.getElementById('contacto')) {
    initContacto();
}

// Recalcular estado cada minuto (hero + contacto)
setInterval(() => {
    actualizarEstado();
    actualizarEstadoContacto();
}, 60000);



//==============================
//UTILIDADES
//===============================
function escapeHTML(texto) {
    if (!texto) return '';
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

function parsearCSV(texto) {
    if (!texto || !texto.trim()) return [];

    // Limpia caracteres especiales invisibles (\r)
    const lineas = texto.replace(/\r/g, '').split('\n')
        .map(l => l.trim())
        .filter(l => l.trim() !== '' && l !== '"""' && l !== '""');
    if (lineas.length < 2) return [];

    // Función interna para dividir una línea por comas sin romper las comas dentro de textos entre comillas
    const splitCSV = (linea) => {
        const resultado = [];
        let celda = '';
        let enComillas = false;
        
        for (let i = 0; i < linea.length; i++) {
            const char = linea[i];
            if (char === '"') {
                enComillas = !enComillas;
            } else if (char === ',' && !enComillas) {
                resultado.push(celda.trim().replace(/^"|"$/g, ''));
                celda = '';
            } else {
                celda += char;
            }
        }

        //limpiar cada linea de csv que venga dentro de las cominarlla antes de agregar al array
        resultado.push(celda.trim().replace(/^"|"$/g, ''));
        return resultado;
    };

    // buscar fila que contiene nombre de columnas // linea 0 csv entonces devuelve 0 el findIndex // -1 significa no encontro nada
    let indexEncabezado = lineas.findIndex(l => l.toLowerCase().includes('categoria'));
    if(indexEncabezado === -1) indexEncabezado = 0;

    // Normalizar encabezados (quitar espacios, comillas y pasar a minúsculas)
    //split devuelve array
    const encabezados = splitCSV(lineas[0]).map(h => h.toLowerCase().trim());
    const productos = [];
    //cada linea de csv cada fila separado por coma
    for (let i = 1; i < lineas.length; i++) {
        const valores = splitCSV(lineas[i]);
        if (valores.length === 0) continue;

        const producto = {};
        //crear objeto de 1 producto  
        encabezados.forEach((key, index) => {
            //recorre encabezados //asigna valor -> clave
            //si existe el valor lo usar sino vacio ''
            //a cada encabezado le da un valor
            //AUMENTA index 1 2 3 4 .. tantas columnas tenga
            producto[key] = valores[index] ? valores[index].trim() : '';
        });

        // Limpieza de precio

            //si existe precio lo convierte a string sino le pone '0'
        const rawPrecio = producto.precio ? String(producto.precio) : '0';
        const precioLimpio = rawPrecio.replace('$', '').replace(/\./g, '').replace(',', '.');
        producto.precio = parseFloat(precioLimpio) || 0; //convierte el string a decimal // si no es un numeor NaN pone 0 

        // Se valida existencia de nombre//si no tiene nombre supone que es fila vacia o incompleta
        if (producto.nombre && producto.nombre.length > 0) {
            productos.push(producto);//agregar el objeto a un json o array este caso
        }
    }
    return productos;
}


// ==================================
// RENDERIZAR MENÚ
// ===============================

// =====================================
// PLATOS AGOTADOS
// =====================================
// En la planilla del menú, la columna "disponible" decide si un plato está agotado.
// Agotado si dice: no, false, falso, 0 o agotado (también sirve una casilla destildada).
// Si la columna no existe o la celda está vacía, el plato se muestra disponible.
function estaAgotado(p) {
    const v = String((p && p.disponible) || '').trim().toLowerCase();
    return ['no', 'false', 'falso', '0', 'agotado'].includes(v);
}

function renderizarMenu(productos) {
    const contenedor = document.getElementById('menu-lista');
    const wrapperCategorias = document.getElementById('categories-wrapper');
    if (!contenedor) return;

    //si lista de productos armada en parsearCSV 
    if (!productos || productos.length === 0) {
        contenedor.innerHTML = '<div class="error">No hay productos disponibles</div>';
        if (wrapperCategorias) wrapperCategorias.innerHTML = '';
        return;
    }

    Object.keys(catalogo).forEach(k => delete catalogo[k]);
    productos.forEach((p, index) => {
        if (!p.id) p.id = 'prod-' + index;
        catalogo[p.id] = p;
    })


    // 1. Agrupar productos por categoría
    const categorias = {};
    productos.forEach(p => {
        //si existe la categoria y no está vacios -> usalo sin espacio : sino usa 'Otros'
        const cat = p.categoria && p.categoria.trim() ? p.categoria.trim() : 'Otros';
        if (!categorias[cat]) categorias[cat] = []; //si no existe en el objeto -> crea array vacio
        categorias[cat].push(p); //agrega al array de categorias
    });

    // Los agotados van al final de cada categoría (sort es estable: el resto mantiene su orden)
    Object.values(categorias).forEach(items => items.sort((a, b) => estaAgotado(a) - estaAgotado(b)));

    //obtiene las claves y ordena alfabeticamente en un Array
    const catsOrdenadas = Object.keys(categorias).sort();


    // 2. Generar BOTONES de categorías automáticamente
    if (wrapperCategorias) {
        let htmlBotones = '';
        htmlBotones += '<span class="category-item active" data-target="todas">TODOS</span>'
        catsOrdenadas.forEach((cat,index) => {
            const catId = 'cat-' + cat.toLowerCase().replace(/[^a-z0-9]/g, '');
            // //index ->posicion array // si es el primer boton  activalo
            // const activeClass = index === 0 ? 'active' : ''; 
            htmlBotones += `<span class="category-item " data-target="${catId}">${escapeHTML(cat.toUpperCase())}</span>`;
        });


        wrapperCategorias.innerHTML = htmlBotones;
    }

    // 3. Generar TARJETAS de productos
    let htmlMenu = '';

    catsOrdenadas.forEach((categoria, index) => { //array solo con las categorias
        
        const items = categorias[categoria]; //objeto que contiene todas las categorias y sus productos
        const catId = 'cat-' + categoria.toLowerCase().replace(/[^a-z0-9]/g, '');
        
        // la primera categoria se pone visible y ocuplar el resto 
        // porque si es el primer elemento 0 del array
        const displayStyle = 'display:block'
        // const displayStyle = index === 0 ? 'display:block' : 'display: none'

        htmlMenu += `<div class="categoria" id="${catId}" style="${displayStyle}">`;
        htmlMenu += `<h2>${escapeHTML(categoria)}</h2>`;
        htmlMenu += `<div class="grid">`;

        items.forEach(p => {
            
            // Las fotos de Drive se piden ya achicadas (600px alcanza para una tarjeta)
            let fotoUrl = p.foto && p.foto.trim() ? driveToDirect(p.foto.trim(), 600) : './fail.webp';

            if(!fotoUrl) {
                fotoUrl = './fail.webp'
            }

            const agotado = estaAgotado(p);

            htmlMenu += `
                <div class="card${agotado ? ' card-agotado' : ''}">
                    <div class="card-body">
                        <div class="card-body-plato">
                            
                            <div class="row">
                                <h3>${escapeHTML(p.nombre)}</h3>
                                
                                <span class="leader"> </span>
                                <div class="precio">$${p.precio.toLocaleString('es-AR')}</div>
                            </div>
                            <div class="row-desc">
                                ${agotado ? '<span class="badge-agotado">Agotado</span>' : ''}
                                <div class="descripcion">${escapeHTML(p.descripcion || '')}</div>
                            </div>
                        
                        </div> 

                        
                        <div class="card-body-agregar" id="controls-${p.id}"></div>
                    </div>
                   
                    <img src="${fotoUrl}" 
                         alt="${escapeHTML(p.nombre)}" 
                         loading="lazy"
                         onerror="this.onerror=null; this.src='./fail.webp'">
                </div>
            `;
        });

        htmlMenu += `</div></div>`;
    })

    contenedor.innerHTML = htmlMenu;

    Object.keys(catalogo).forEach(renderControls)
}
//===================================
//CARRITO DE COMPRA
//=================================
function renderControls(id) {
    const el = document.getElementById('controls-' + id);
    if(!el) return //si no existe el elemento salimos
    // Plato agotado: sin botón para agregar
    if (estaAgotado(catalogo[id])) { el.innerHTML = ''; return; }
    const qty = cart[id] || 0; //cantidad actual o 0 si no existe

    if(qty == 0) {
        //solo boton + si no hay nada en el carrito
        // data-action y data-id sirviran para delegación de eventos
        el.innerHTML = `<button class="btn-add" data-action="add" data-id="${id}">+</button>`
    } else {
        // si existe algo en carrito
        el.innerHTML=`
            <div class="qty-box">
                <button data-action="remove" data-id="${id}">–</button>
                <span class="qty-num">${qty}</span>
                <button data-action="add" data-id="${id}">+</button>
            </div>
        `
    }
}

//Agregar unidad
function addItem(id) {
    //si no existe -> arranca en 0. Si existe, suma 1.
    if (estaAgotado(catalogo[id])) return; // no se puede pedir un plato agotado
    try {
        cart[id] = (cart[id] || 0) + 1;

       
        renderControls(id);
    
            
        renderCartBar();
        
        renderDrawer();

    }catch (error) {
        console.error(error)
    }
 
}

//Resta unidad. Si llega a 0 , elimina el producto del carrito
function removeItem(id) {
    if(!cart[id]) return; // si no existe ,salimos
    cart[id] -= 1;
    if(cart[id] <= 0) delete cart[id]; //elimina la clave del objeto
    renderControls(id);
    renderCartBar();
    renderDrawer();
}

// Calcular totales del carrito -> cuantos productos y cuanto dinero

function cartTotals() {
    let count = 0, total = 0;
    //Convertir {a:2, b:1} en [["a",2],["b",1]] array
    Object.entries(cart).forEach(([id, qty]) => {
        const item = catalogo[id];
        if(item) {
            count += qty;       //suma en unidadades
            total += qty * item.precio; //suma en plata
        }
    })


    const descuento = calcularDescuento()

    return { 
        count, 
        total: Math.max(0, total- descuento),
        totalOriginal: total,
        descuento
    
    }
}
// ==========================================
// Barra flotante del carrito
// ==========================================

function renderCartBar() {
    const { count, total } = cartTotals();//desctructuracion
    const bar = document.getElementById('cartBar');
    if (!bar) return;

   
    //actualizar el numero en el badge(insignia)
    document.getElementById('cartCount').innerHTML = count;
    //actualizar el total
    document.getElementById('cartTotal').textContent = fmt(total);

    //mostrar/ocultar la barra de productos segun haya productos o no
    bar.classList.toggle('show' , count >0)

}

// ==========================================
// DRAWER (panel lateral del carrito)
// ==========================================

function renderDrawer() {
    const body = document.getElementById('drawerBody');
    const totalEl = document.getElementById('drawerTotal');
    if (!body) return;

    const { total, totalOriginal, descuento } = cartTotals();
    const entries = Object.entries(cart); // array de [id, cantidad]

    if (entries.length === 0) {
        // Si el carrito está vacío, mostramos mensaje
        body.innerHTML = `<div class="drawer-empty">Todavía no agregaste nada</div>`;
    } else {
        // Generamos una fila HTML por cada producto en el carrito
        body.innerHTML = entries.map(([id, qty]) => {
            const item = catalogo[id];
            if (!item) return '';
            return `
                <div class="drawer-item">
                    <div>
                        <div class="drawer-item-name">${escapeHTML(item.nombre)}</div>
                        <div class="drawer-item-sub">${fmt(item.precio)} c/u</div>
                    </div>
                    <div class="drawer-item-right">
                        <div class="drawer-qty">
                            <button data-action="remove" data-id="${id}">–</button>
                            <span class="qty-num">${qty}</span>
                            <button data-action="add" data-id="${id}">+</button>
                        </div>
                        <div class="drawer-item-price">${fmt(item.precio * qty)}</div>
                    </div>
                </div>
            `;
        }).join(''); // .join('') une todos los strings del array en uno solo
    }

    //Mostrar descuento si hay promo aplicada
    if(codigoAplicado && descuento > 0) {
        body.innerHTML += `
                <div class="promo-info-drawer">
                    <div class="promo-info-header">
                       <span><i class="fas fa-tag"></i>  <strong>${escapeHTML(codigoAplicado.nombre || 'Promo aplicada')}</strong></span>
                    </div>

                    <div class="promo-info-row">
                        <span>Subtotal</span>
                        <span>${fmt(totalOriginal)}</span>
                    </div>

                    <div class="promo-info-row descuento">
                        <span>Descuento</span>
                        <span>-${fmt(descuento)}</span>
                    </div>

                    <div class="promo-info-row total-final">
                        <span>Total</span>
                        <span>${fmt(total)}</span>
                    </div>
                </div>
            `;
    }

    if (totalEl) totalEl.textContent = fmt(total);
    updateWhatsappLink(); // actualiza el link del botón de WhatsApp
}

// Arma el mensaje y la URL para enviar el pedido por WhatsApp
function updateWhatsappLink() {
    const entries = Object.entries(cart);
    const { total, totalOriginal, descuento } = cartTotals();
    
    // Armamos el mensaje línea por línea
    let msg = "Hola! Quiero hacer este pedido:\n\n";
    entries.forEach(([id, qty]) => {
        const item = catalogo[id];
        if (item) msg += `• ${qty}x ${item.nombre} - ${fmt(item.precio * qty)}\n`;
    });
    
    if (codigoAplicado && descuento > 0) {
        msg += `\nSubtotal: ${fmt(totalOriginal)}`;
        msg += `\nDescuento (${codigoAplicado.codigo}): -${fmt(descuento)}` 
    }

    msg += `\nTotal: ${fmt(total)}`;
    
    // encodeURIComponent convierte espacios y caracteres raros en formato URL
    // Ejemplo: "Hola!" → "Hola%21"
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    
    // Actualizamos el href del botón
    const btn = document.getElementById('btnWhatsapp');
    if (btn) btn.href = url;
}

// Funciones para abrir y cerrar el drawer
function openDrawer() {
    document.getElementById('overlay')?.classList.add('show');
    document.getElementById('drawer')?.classList.add('show');
}
function closeDrawer() {
    document.getElementById('overlay')?.classList.remove('show');
    document.getElementById('drawer')?.classList.remove('show');
}

// Listeners para abrir/cerrar
// ?.addEventListener = "si el elemento existe, agregale el listener" (optional chaining)
document.getElementById('cartBar')?.addEventListener('click', openDrawer);
document.getElementById('drawerClose')?.addEventListener('click', closeDrawer);
document.getElementById('overlay')?.addEventListener('click', closeDrawer);

// ==========================================
// 5. OBTENCIÓN DE DATOS (OFFLINE + FETCH)
// ==========================================
async function cargarMenu() {
    const contenedor = document.getElementById('menu-lista');
    const mensajeOffline = document.getElementById('mensaje-offline');

    if (!contenedor) return;

    // 1. Cargar desde LocalStorage para mostrar rápido
    const cacheData = localStorage.getItem(CACHE_KEY);
    let hayCache = false;

    if (cacheData) {
        try {
            const productos = JSON.parse(cacheData);
            if (productos && productos.length > 0) {
                renderizarMenu(productos);
                hayCache = true;
            }
        } catch (e) {
            console.error('Error en caché:', e);
        }
    } 


    // Petición a la API Vercel
    try {
        const productos = await fetchSeguro(CSV_URL_SERVER);

        if (productos.length > 0) {
            localStorage.setItem(CACHE_KEY, JSON.stringify(productos));
            renderizarMenu(productos);
            if (mensajeOffline) mensajeOffline.style.display = 'none';
        } else {
            throw new Error('Menú vacío');
        }
    } catch (error) {
        console.error('Error cargando menú:', error.message);
        if (!hayCache) {
            contenedor.innerHTML = `
                <div class="error">
                    ⚠️ No se pudo cargar el menú. Verificá tu conexión a internet.
                </div>`;
        } else if (mensajeOffline) {
            mensajeOffline.style.display = 'block';
        }
    }

    if (typeof renderCartBar === 'function') renderCartBar();
    if (typeof renderDrawer === 'function') renderDrawer();
}
//si no existe no ejecutes -> ?
// document.getElementById('categories-wrapper')?.addEventListener('click', (e) => {
//     //elemento exacto donde se hizo click //buscar hacia arriba(contenedor )  el elemento que tiene esa clase
//     const item = e.target.closest('.category-item');
//     if(!item) return; //si no hay pestaña //click en vacio del contenedor

//     //quitar 'active' a todos los botones
//     document.querySelectorAll('#categories-wrapper .category-item').forEach((el)=> el.classList.remove('active'));
//     item.classList.add('active');//solo agregarlo al clickeado

//     const targetId = item.dataset.target;

//     //ocultar todas las secciones del menú y omstramos Unicamente la elegida
//     document.querySelectorAll('#menu .categoria').forEach(section => {
//         if(targetId == 'todas' || section.id === targetId) {
//             section.style.display = 'block';
//         } else {
//             section.style.display = 'none';
//         }
//     })
// })


// ============================
// PETICION API 
// =============================
// Helper de Petición
// ============================
// PETICION API (MEJORADA)
// =============================
async function fetchSeguro(url) {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error(`HTTP Error ${respuesta.status}`);

    // Detectar si es JSON (Vercel API) o CSV (Google Sheets directo)
    const contentType = respuesta.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
        // Respuesta JSON desde Vercel API
        const data = await respuesta.json();
        if (!data.success || !Array.isArray(data.data)) {
            throw new Error('Estructura de respuesta inválida');
        }
        return data.data;
    } else {
        // Respuesta CSV desde Google Sheets directo
        const texto = await respuesta.text();
        const productos = parsearCSV(texto);
        return productos;
    }
}
// ==============================
// PROMOS
// ==============================

const PROMO_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSNwiSqg9U6SwSeoTX48G-X8dKTEIFCO-8XmOHdj8XhY-V8CG8YsnAwMcMtYeZEYM4byjKGG_uylrpG/pub?gid=1601814364&single=true&output=csv';
const PROMO_CACHE_KEY = 'promo_cache';

let promosActivas = [];
let codigoAplicado = null;


async function cargarPromos() {
    const cacheData = localStorage.getItem(PROMO_CACHE_KEY);

    if (cacheData) {
        try {
            procesarPromos(JSON.parse(cacheData));
        } catch (e) {
            console.error('Error cache promos:', e);
        }
    }

    try {
        const promos = await fetchSeguro(PROMO_CSV_URL_SERVER);  // ✅ Ya viene parseado

        if (promos && promos.length > 0) {
            localStorage.setItem(PROMO_CACHE_KEY, JSON.stringify(promos));
            procesarPromos(promos);
        }
    } catch (error) {
        console.error('Error al cargar promos:', error.message);
    }
}

// ==========================================
// SEPARADOR INTELIGENTE DE PRODUCTOS
// ==========================================
// Acepta ";" o "," como separador.
// Si el texto tiene ";", usa ";" (ideal para nombres con coma).
// Si no, usa "," (compatibilidad con lo viejo).
function splitProductos(str) {
    const s = String(str || '');
    const separador = ";";
    return s
        .split(separador)
        .map(n => n.trim())
        .filter(n => n !== '');
}

// ==========================================
// AGREGAR COMBO COMPLETO AL CARRITO (1 clic)
// ==========================================
// Carga todos los productos de la promo al carrito,
// aplica el código automáticamente y abre el drawer
// para que el cliente pueda sacar/agregar lo que quiera.

function agregarPromoAlCarrito(index) {
    
    const promo = promosActivas[index];
    if (!promo) {
        console.error(`❌ Promo no encontrada en index ${index}`);
        return;
    }
    
 

    const tipo = String(promo.tipo || '').toLowerCase();
    const idsAgregados = [];

    // 1. Agregar los productos del paquete (campo "productos")
    const partes = splitProductos(promo.productos).map(n => n.toLowerCase());

    
    for (const parte of partes) {
        const [nombreRaw, cantRaw] = parte.split('*');
        const nombre = String(nombreRaw || '').trim().toLowerCase();
        let cantidad = parseInt(cantRaw) || 1;

        // Si es 2x1, 3x1, etc → cargar N unidades para que aplique el descuento
        if (tipo.includes('x1')) {
            const n = parseInt(tipo) || 2;
            cantidad = Math.max(cantidad, n);
        }
        if (!nombre) continue;

   
        // ¿Existe como producto exacto?
        // (los platos agotados no se agregan)
        let entry = Object.entries(catalogo).find(([id, p]) =>
            String(p.nombre || '').trim().toLowerCase() === nombre && !estaAgotado(p)
        );

        // if (entry) {
        // } else {
        //     // ¿No? Busco por categoría y agarro el más barato
        //     entry = Object.entries(catalogo)
        //         .filter(([id, p]) => String(p.categoria || '').trim().toLowerCase() === nombre)
        //         .sort((a, b) => a[1].precio - b[1].precio)[0];
            
        //     if (entry) {
        //     } else {
        //         console.warn(`⚠️ NO encontrado: "${nombre}"`);
        //     }
        // }

        if (entry) {
            cart[entry[0]] = (cart[entry[0]] || 0) + cantidad;
            idsAgregados.push(entry[0]);
        }
    }

    // 2. Si es promo de REGALO, agrego también el regalo
    if (tipo === 'regalo') {
        const catRegalo = String(promo.categoria || '').trim().toLowerCase();
        
        const regalo = Object.entries(catalogo)
            .filter(([id, p]) => String(p.categoria || '').trim().toLowerCase() === catRegalo && !estaAgotado(p))
            .sort((a, b) => a[1].precio - b[1].precio)[0];

        if (regalo) {
            cart[regalo[0]] = (cart[regalo[0]] || 0) + 1;
            idsAgregados.push(regalo[0]);
        } else {
            console.warn(`⚠️ No se encontró regalo en categoría "${catRegalo}"`);
        }
    }


    if (idsAgregados.length === 0) {
        console.error(`❌ No se agregó nada al carrito`);
        mostrarNotificacion('No se encontraron productos para esta promo');
        return;
    }

    // 3. Aplicar el código AUTOMÁTICAMENTE
    codigoAplicado = promo;

    // 4. Actualizar UI
    idsAgregados.forEach(id => renderControls(id));
    renderCartBar();
    renderDrawer();
    renderizarPromos();

    mostrarNotificacion(`🛒 "${promo.nombre}" agregado al pedido`);
    openDrawer();
}

// ==========================================
// PEDIR PROMO DIRECTO POR WHATSAPP
// ==========================================
// Abre WhatsApp con el mensaje ya armado (sin pasar por el carrito)
function pedirPromoPorWhatsapp(index) {
    const promo = promosActivas[index];
    if (!promo) return;

    const tipo = String(promo.tipo || '').toLowerCase();

    let msg = `Hola! Quiero pedir esta promo \n\n`;
    msg += ` ${promo.nombre}\n`;

    // Lista lo que incluye (limpiando el *1, *2)
    splitProductos(promo.productos).map(n => n.toLowerCase());

    if (tipo === 'regalo') {
        msg += `• ${promo.categoria || 'Regalo'} GRATIS \n`;
    }

    msg += `\nCódigo: ${promo.codigo || ''}`;

    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
}

function parseFecha(str) {
    if (!str) return null;

    // Soporta fechas dd/mm/yyyy
    if (String(str).includes('/')) {
        const partes = String(str).split('/');
        if (partes.length === 3) {
            const dia = parseInt(partes[0], 10);
            const mes = parseInt(partes[1], 10) - 1;
            const anio = parseInt(partes[2], 10);
            return new Date(anio, mes, dia);
        }
    }

    return new Date(str);
}


function promoValida(promo) {
    const activa = String(promo.activa || '').trim().toUpperCase();

    if (!['TRUE', 'VERDADERO', '1', 'SI', 'SÍ'].includes(activa)) {
        return false;
    }

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (promo.inicio) {
        const inicio = parseFecha(promo.inicio);
        if (inicio && hoy < inicio) return false;
    }

    if (promo.fin) {
        const fin = parseFecha(promo.fin);
        if (fin) {
            fin.setHours(23, 59, 59, 999);
            if (hoy > fin) return false;
        }
    }

    return true;
}


function procesarPromos(promos) {
    promosActivas = promos.filter(promoValida);

    const section = document.getElementById('promos');
    if (!section) return;

    section.style.display = promosActivas.length ? 'block' : 'none';

    if (promosActivas.length) {
        renderizarPromos();
    }
}


function renderizarPromos() {
    const grid = document.getElementById('promos-grid');
    if (!grid) return;

    let html = '';

    promosActivas.forEach((promo, index) => {
        // Convierte links de Google Drive a imagen directa y achicada
        let fotoUrl = promo.foto && promo.foto.trim() ? driveToDirect(promo.foto.trim(), 800) : './fail.webp';

        const valor = parseFloat(promo.valor) || 0; //convertir a entero
        const tipo = String(promo.tipo || '').toLowerCase(); //comparar en minuscula

        let badge = '';

        //Segun el tipo, mostramos texto diferente
        if (tipo === 'porcentaje') badge = `${valor}% OFF`;
        if (tipo === 'monto') badge = `-${fmt(valor)}`;
        if (tipo === 'combo') badge = 'COMBO';
        if (tipo === 'regalo') badge = "REGALO"
        if (tipo.includes('x1')) badge = tipo.toUpperCase();


        //FECHA DE VENCIMIENTO


        let fechaFin = ''; //fecha formateada

        if(promo.fin){
            //convertir de texto a objeto Date
            const fecha = new Date(promo.fin);

            //verificar si fecha es valida
            if( !isNaN(fecha.getTime())) {
                //formatear fecha: dia y mes 
                fechaFin = fecha.toLocaleDateString('es-AR', {
                    day: '2-digit', // dia con digito (01,02,31)
                    month: 'short' //mes corto (ene,feb)
                })
            }
        }
        // PRECIOS ANTES Y DESPUES SOLO COMBOS

        let preciosHtml = '';

        //solo mostrar precios si es un combo y tiene precio combo
        if(tipo === 'combo' && promo.precio_combo) {

            // Convertirmos el precio del combo a número
            const precioCombo = parseFloat(promo.precio_combo);
            // calculamos precio individual sumando los productos
            // Separamos los productos del combo por comas
            // Ej: "Especial, cerveza" -> ["Especial", "cerveza"]
            const partes = splitProductos(promo.productos).map(n => n.toLowerCase());
            //cuanto costaria los productos por separado
            let sumaIndividual = 0;
        
            for (const parte of partes) {
                const [nombreRaw, cantRaw] = parte.split('*');
                const nombre = String(nombreRaw || '').trim().toLowerCase();
                const cantidad = parseInt(cantRaw) || 1;

                if (!nombre) continue;

                const esProducto = Object.values(catalogo).some(p =>
                    String(p.nombre || '').trim().toLowerCase() === nombre
                );

                if (esProducto) {
                    const prod = Object.values(catalogo).find(p =>
                        String(p.nombre || '').trim().toLowerCase() === nombre
                    );
                    if (prod) sumaIndividual += prod.precio * cantidad;
                } else {
                    // Categoría: agarramos los más caros como referencia
                    const preciosCat = Object.values(catalogo)
                        .filter(p => String(p.categoria || '').trim().toLowerCase() === nombre)
                        .map(p => p.precio)
                        .sort((a, b) => b - a);

                    for (let i = 0; i < cantidad && i < preciosCat.length; i++) {
                        sumaIndividual += preciosCat[i];
                    }
                }
            }
            //solo mostramos los precios si el individual es más caro que el combo
            if (sumaIndividual > precioCombo) {
                preciosHtml = `
                    <div class="precios-promo">
                        <span class="precio-antes">$${sumaIndividual.toLocaleString('es-AR')}</span>
                        <span class="precio-ahora">$${precioCombo.toLocaleString('es-AR')}</span>
                    </div>
                `;       
            }
        }
        else if (tipo.includes('x1') && promo.productos) {
            const n = parseInt(tipo) || 2;  // 2 para 2x1, 3 para 3x1
            const productosPromo = splitProductos(promo.productos).map(n => n.toLowerCase());

            if (productosPromo.length > 0) {
                let precioUnitario = 0;

                // Buscar el precio del producto
                for (const nombre of productosPromo) {
                    const [nombreRaw, cantRaw] = nombre.split('*');
                    const nom = String(nombreRaw || '').trim();
                    
                    const prod = Object.values(catalogo).find(p =>
                        String(p.nombre || '').trim().toLowerCase() === nom
                    );

                    if (prod) {
                        precioUnitario = prod.precio;
                        break;
                    }
                }

                if (precioUnitario > 0) {
                    const precioAntes = precioUnitario * n;   // pagaría N unidades
                    const precioAhora = precioUnitario;       // paga solo 1

                    preciosHtml = `
                        <div class="precios-promo">
                            <span class="precio-antes">$${precioAntes.toLocaleString('es-AR')}</span>
                            <span class="precio-ahora">$${precioAhora.toLocaleString('es-AR')}</span>
                        </div>
                    `;
                }
            }
        }
      
 

        // CASO 2: PORCENTAJE o MONTO en productos específicos (no categoría)
        else if ((tipo === 'porcentaje' || tipo === 'monto') && promo.productos) {
            const productosPromo = splitProductos(promo.productos).map(n => n.toLowerCase());

            // Solo mostrar si hay productos específicos (no categoría vacía)
            if (productosPromo.length > 0 && !promo.categoria) {
                let sumaOriginal = 0;
                let sumaConDescuento = 0;

                for (const nombre of productosPromo) {
                    const prod = Object.values(catalogo).find(p =>
                        String(p.nombre || '').trim().toLowerCase() === nombre.toLowerCase()
                    );

                    if (prod) {
                        sumaOriginal += prod.precio;

                        if (tipo === 'porcentaje') {
                            const descuento = prod.precio * (valor / 100);
                            sumaConDescuento += prod.precio - descuento;
                        } else if (tipo === 'monto') {
                            // Para monto, repartir proporcionalmente
                            sumaConDescuento += Math.max(0, prod.precio - valor);
                        }
                    }
                }

                if (sumaOriginal > sumaConDescuento) {
                    preciosHtml = `
                        <div class="precios-promo">
                            <span class="precio-antes">$${sumaOriginal.toLocaleString('es-AR')}</span>
                            <span class="precio-ahora">$${Math.round(sumaConDescuento).toLocaleString('es-AR')}</span>
                        </div>
                    `;
                }
            }
        }

        //comparar si el codigo de la promo es igual al código aplicado
        const aplicada = codigoAplicado && codigoAplicado.codigo === promo.codigo;


        html += `
            <div class="promo-card ${aplicada ? 'promo-aplicada' : ''}">
                <div class="promo-badge">${badge}</div>

                <img src="${fotoUrl}" 
                     alt="${escapeHTML(promo.nombre || '')}" 
                     loading="lazy"
                     onerror="this.onerror=null; this.src='./fail.webp'">

                <div class="card-body-promo">
                    <div class="card-body-plato-promo">
                        <div class="row-promo">
                            <h3>${escapeHTML(promo.nombre || 'Promo')}</h3>
                            <div class="descripcion-promo">
                                ${escapeHTML(promo.descripcion || promo.mensaje || '')}
                            </div>
                        </div>
                        <div class="promo-line"></div>
                    

                        
                        
                        <div class="row-desc-price">
                            
                            <div class="row-desc-content">

                                                        <div class="promo-code-display">
                                    ${fechaFin ? `<div class="promo-fecha">Vence: ${fechaFin}</div>` : ''}
                                </div>                            
                            </div>

                            <!-- precios antes/despues (solo combos) -->
                            ${preciosHtml}
                            
                        </div>



                    </div>

                    <div class="card-body-botones">
                        ${
                            aplicada
                            ? `<button class="btn-promo-applied" disabled>✓ Aplicado</button>`
                            : `<button class="btn-apply-promo" data-promo-index="${index}">Aplicar</button>`
                        }
                        ${(tipo === 'combo' || tipo === 'regalo' || tipo.includes('x1')) ? `
                            <button class="btn-add-promo" data-add-index="${index}">
                                <i class="fas fa-cart-plus"></i> Agregar al pedido
                            </button>
                            <button class="btn-wa-promo" data-wa-index="${index}">
                                <i class="fab fa-whatsapp"></i> Pedir directo
                            </button>
                        ` : ''}
                    </div>
                </div>
            </div>
        `;
    });

    grid.innerHTML = html;
}


function aplicarPromoDesdeCard(index) {
    const promo = promosActivas[index];
    if (!promo) return;

    codigoAplicado = promo;

    mostrarNotificacion(`Código ${promo.codigo} aplicado`);

    // Actualiza carrito, drawer y tarjetas
    renderCartBar();
    renderDrawer();
    renderizarPromos();
}

function descuentoNx1(n) {
    const categoria = String(codigoAplicado.categoria || '').trim().toLowerCase();
    const unidades = [];

    Object.entries(cart).forEach(([id, qty]) => {
        const item = catalogo[id];
        if (!item) return;

        const catItem = String(item.categoria || '').trim().toLowerCase();

        if (!categoria || categoria === 'todo' || catItem === categoria) {
            for (let i = 0; i < qty; i++) {
                unidades.push(item.precio);
            }
        }
    });

    if (unidades.length < n) return 0;

    // Ordenamos de mayor a menor (pagás los más caros, regalás los baratos)
    unidades.sort((a, b) => b - a);

    let descuento = 0;

    // Cada grupo de N: 1 paga, N-1 gratis
    for (let i = 0; i < unidades.length; i++) {
        const posEnGrupo = (i % n) + 1;  // 1, 2, 3... N
        if (posEnGrupo !== 1) {
            descuento += unidades[i];  // los que NO son el primero del grupo → gratis
        }
    }

    return descuento;
}

function calcularDescuento() {
    if (!codigoAplicado) return 0;

 
    const tipo = String(codigoAplicado.tipo || '').toLowerCase();
    if (tipo === 'combo') return descuentoCombo();
    if (tipo === 'regalo') return descuentoRegalo();

    if (tipo.includes('x1')) {
        const n = parseInt(tipo) || 2;
        return descuentoNx1(n);
    }

    // ====================
    // PORCENTAJE O MONTO (versión mejorada)
    // ====================
    const valor = parseFloat(codigoAplicado.valor) || 0;
    const categoriaPromo = String(codigoAplicado.categoria || '').trim().toLowerCase();
 
    const productosPromo = splitProductos(codigoAplicado.productos).map(n => n.toLowerCase());

 
    // 🔑 NUEVA LÓGICA: si hay productos listados, usarlos como filtro
    // (aunque categoria esté vacía, solo descuenta esos productos)
    let totalAplicable = 0;

    Object.entries(cart).forEach(([id, qty]) => {
        const item = catalogo[id];
        if (!item) return;

        const catItem = String(item.categoria || '').trim().toLowerCase();
        const nomItem = String(item.nombre || '').trim().toLowerCase();

        let aplica = false;

        // Caso 1: hay productos listados → solo aplica a esos
        if (productosPromo.length > 0) {
            aplica = productosPromo.some(p => p === nomItem || p === catItem);
        }
        // Caso 2: no hay productos pero sí categoría → filtra por categoría
        else if (categoriaPromo && categoriaPromo !== 'todo') {
            aplica = catItem === categoriaPromo;
        }
        // Caso 3: todo vacío o "todo" → aplica a todo
        else {
            aplica = true;
        }

        if (aplica) {
            totalAplicable += qty * item.precio;
        }
    });

    if (tipo === 'porcentaje') {
        return totalAplicable * (valor / 100);
    }
    
    if (tipo === 'monto') {
        return Math.min(valor, totalAplicable);
    }

    return 0;
}


// ==========================================
// DESCUENTO TIPO REGALO
// ==========================================
// Requisitos (en Excel columna "productos"):
//   "2 lomos*1" = necesita 2 lomos para aplicar
// Regalo (en Excel columna "categoria"):
//   "papas" = la papa más barata sale gratis
function descuentoRegalo() {
    // 1. Verificar que el carrito cumple el requisito
    const requisitos   = splitProductos(codigoAplicado.productos).map(n => n.toLowerCase());

    for (const req of requisitos) {
        const [nombreRaw, cantRaw] = req.split('*');
        const nombre = String(nombreRaw || '').trim();
        const cantidad = parseInt(cantRaw) || 1;
        if (!nombre) continue;

        // Buscar cantidad en carrito (por nombre exacto o por categoría)
        let qtyEnCarrito = 0;
        Object.entries(cart).forEach(([id, q]) => {
            const item = catalogo[id];
            if (!item) return;
            const nom = String(item.nombre || '').trim().toLowerCase();
            const cat = String(item.categoria || '').trim().toLowerCase();
            if (nom === nombre || cat === nombre) qtyEnCarrito += q;
        });

        if (qtyEnCarrito < cantidad) return 0; // no cumple requisito
    }

    // 2. Buscar el regalo en el carrito (por categoría)
    const catRegalo = String(codigoAplicado.categoria || '').trim().toLowerCase();
    if (!catRegalo) return 0;

    const preciosRegalo = [];
    Object.entries(cart).forEach(([id, qty]) => {
        const item = catalogo[id];
        if (!item) return;
        if (String(item.categoria || '').trim().toLowerCase() === catRegalo) {
            for (let i = 0; i < qty; i++) preciosRegalo.push(item.precio);
        }
    });

    if (preciosRegalo.length === 0) return 0;

    // 3. El más barato sale gratis
    preciosRegalo.sort((a, b) => a - b);
    return preciosRegalo[0];
}


function descuentoCombo() {

    // Convertimos "milanesa,papas,coca" en array:
    // ["milanesa", "papas", "coca"]
    const partes = splitProductos(codigoAplicado.productos).map(n => n.toLowerCase());    // Saca los vacíos

    // Precio especial del combo (ej: $12.000)
    const precioCombo = parseFloat(codigoAplicado.precio_combo) || 0;

    // Si no hay productos o no hay precio, no hay combo
    if (partes.length === 0 || precioCombo === 0) return 0;

    // Vamos a sumar el precio individual de cada producto del combo
    let suma = 0;

    // Recorremos cada producto que debería estar en el combo
    for (const parte of partes) {
        const [nombreRaw, cantRaw] = parte.split('*');
        const nombre = String(nombreRaw || '').trim().toLowerCase();
        const cantidad = parseInt(cantRaw) || 1;

        if (!nombre) return 0;

        // ¿Existe como PLATO en el menú? → exacto. Si no → categoría.
        const esProducto = Object.values(catalogo).some(p =>
            String(p.nombre || '').trim().toLowerCase() === nombre
        );

        const s = esProducto
            ? sumaPorNombreExacto(nombre, cantidad)
            : sumaPorCategoria(nombre, cantidad);

        if (s === 0) return 0;
        suma += s;
    }

    // El descuento es la diferencia:
    // Si individual = $13.000 y combo = $12.000
    // descuento = $13.000 - $12.000 = $1.000
    // Math.max(0, ...) asegura que nunca sea negativo
    return Math.max(0, suma - precioCombo);
}



function sumaPorNombreExacto(nombre, cantidad) {
    const entry = Object.entries(cart).find(([id, qty]) => {
        const item = catalogo[id];
        return item && qty >= cantidad &&
               String(item.nombre || '').trim().toLowerCase() === nombre;
    });

    if (!entry) return 0;
    return catalogo[entry[0]].precio * cantidad;
}

function sumaPorCategoria(nombre, cantidad) {
    const precios = [];

    Object.entries(cart).forEach(([id, qty]) => {
        const item = catalogo[id];
        if (!item) return;

        const catItem = String(item.categoria || '').trim().toLowerCase();
        if (catItem === nombre) {
            for (let i = 0; i < qty; i++) precios.push(item.precio);
        }
    });

    if (precios.length < cantidad) return 0;

    precios.sort((a, b) => b - a);
    let suma = 0;
    for (let i = 0; i < cantidad; i++) suma += precios[i];
    return suma;
}




function mostrarNotificacion(mensaje) {
    let notif = document.getElementById('notif-promo');

    if (!notif) {
        notif = document.createElement('div');
        notif.id = 'notif-promo';
        notif.className = 'notification-promo';
        document.body.appendChild(notif);
    }

    notif.textContent = mensaje;
    notif.classList.add('show');

    setTimeout(() => {
        notif.classList.remove('show');
    }, 2500);
}


 
// ====================================
// GALERÍA DE FOTOS
// ====================================

// ancho: tamaño en px que pedimos a Google (la imagen viene ya achicada)
function driveToDirect(url, ancho = 1200) {
    if ( !url) return ''; //si no hay URL

    if(url.includes('drive.google.com')){

        //Esta regex extrae el ID del archivo( /d/ y /view)
        const match = url.match(/\/d\/([^\/]+)/);

        if (match && match[1]) {
            return `https://lh3.googleusercontent.com/d/${match[1]}=w${ancho}`;
        }
    }

    //si no es de drive la damos tal cual
    return url;

}

// ---------- ARRAY DE FOTOS ----------
// Acá definimos todas las fotos de la galería
// Cada objeto tiene:
// - img: URL de la foto (puede ser de Drive)
// - cat: categoría para los filtros (ambiente, platos, equipo)
// - desc: descripción que aparece al hacer hover
// - size: tamaño en el grid (big=2x2, wide=2x1, tall=1x2, vacío=1x1)
// - icono: ícono de Font Awesome si falla la imagen
const fotos = [
    { img: "https://drive.google.com/file/d/1nr4d0-CbadUDo5Jdxx2RrxZ38epTKV-R/view?usp=drive_link", cat: "ambito", desc: "", size: "big",   icono: "fa-store" },
    { img: "https://drive.google.com/file/d/1zauxhOmR_AXb7oURBD6MbftTFgabEIP9/view?usp=drive_link", cat: "platos",   desc: "",    size: "",      icono: "fa-pizza-slice" },
    { img: "https://drive.google.com/file/d/1_PiWyu7mFRy6kY-MEhR4o3v9W1HP9ido/view?usp=drive_link", cat: "platos",   desc: "",      size: "tall",  icono: "fa-utensils" },
    { img: "https://drive.google.com/file/d/1zauxhOmR_AXb7oURBD6MbftTFgabEIP9/view?usp=drive_link", cat: "ambiente", desc: "",            size: "wide",  icono: "fa-wine-glass" },
    { img: "https://drive.google.com/file/d/1lIr_8T-oDTIqU7xwIL8Jzia7m3_BIuZ9/view?usp=drive_link", cat: "equipo",   desc: "",      size: "",      icono: "fa-users" },
    // { img: "https://drive.google.com/file/d/TU_ID_6/view", cat: "platos",   desc: "Postre de la casa",   size: "",      icono: "fa-ice-cream" },
    // { img: "https://drive.google.com/file/d/TU_ID_7/view", cat: "ambiente", desc: "La entrada",          size: "wide",  icono: "fa-door-open" },
    // { img: "https://drive.google.com/file/d/TU_ID_8/view", cat: "ambiente", desc: "Mesas al aire libre", size: "",      icono: "fa-chair" },
];


// --- Array de categorias para los filtros
// los botones de filtro que aparecen arriba de la galeria
const categoriasGaleria = [
    // { id: "todos", label: "Todos"},
    // { id: "ambiente", label: "Ambiente"},
    // { id: "platos", label: "Platos"},
    // { id: "equipo", label: "Equipo"},
    // { id: "cantantes", label: "Cantantes"}
]

// ------------------VARIABLES GLOBALES----
const gridGaleria = document.getElementById("galeriaGrid");
const filtrosEl = document.getElementById('filtros');
let filtroActivo = "todos"; //ahora que filtro está seleccionado
let visibles = [];  //fotos que se estan mostrando

// -------------Pintar los botones de filtro
function pintarFiltroGaleria() {
    if (!filtrosEl) return; //si no existe el contenedor ,salimos

    // generar boton para categoria
    //map convierte un array en otro array nuevo (misma longitud, misma cantidad de elementos)
    filtrosEl.innerHTML = categoriasGaleria.map(c =>
        `<button class="filtro-btn${c.id===filtroActivo?' active': ''}" data-cat="${c.id}">${c.label}</button>`
    ).join('')//array de botones juntarlo

    //Agregar evento click a cada botón
    filtrosEl.querySelectorAll('.filtro-btn').forEach(btn => {
        btn.onclick = () => {
            filtroActivo = btn.dataset.cat; //actualizar el filtro activo// segun que booton de la barra se toco
            pintarFiltroGaleria(); // Repintar los botones (par amarcar el activo)
            pintarGridGaleria(); // Repintamos las fotos filtradas
        }
    })
}

function pintarGridGaleria(){
    if(!gridGaleria) return // si no existe el contenedor, salimos

    // filtramos las fotos según el filtro activo
    // si es "todos" , mostramos todas, si no , solo las de la categoria
    visibles = filtroActivo == "todos"
    ? fotos
    : fotos.filter(f => f.cat === filtroActivo)

    //Generamos el HTML de cada foto
    //this.replaceWith() reemplaza la etiqueta img
    //Object.assign(elemento, {propiedades}) //asigna varias propiedades de golpe
    gridGaleria.innerHTML = visibles.map((f, i) =>`
        <div class="g-item ${f.size}" data-index="${i}">
            <img data-src="${driveToDirect(f.img, 800)}" alt="${f.desc}" loading="lazy"
                 onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'g-fallback',innerHTML:'<i class=\\'fas ${f.icono}\\'></i>'}))">
            <div class="g-overlay"><span>${f.desc}</span></div>
            <div class="g-zoom-icon"><i class="fas fa-expand"></i></div>
        </div>
    `).join('');

    //agregar el evento click a cada foto para abrir el ligthbox
    gridGaleria.querySelectorAll('.g-item').forEach(el => {
        el.onclick = () => abrirLigthbox(parseInt(el.dataset.index));
    })

    //Iniciarlizar lazy load
    initLazyLoad();
}
function initLazyLoad() {
    // Limpiar observers anteriores si existen
    if (window.galleryObserver) {
        window.galleryObserver.disconnect();
    }

    // Crear el observer
    window.galleryObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const container = entry.target;
                const img = container.querySelector('img');
                
                if (img && img.dataset.src) {
                    // Cargar la imagen
                    img.src = img.dataset.src;
                    
                    // Cuando termine de cargar
                    img.onload = () => {
                        img.classList.remove('loading');
                        img.classList.add('loaded');
                        container.classList.remove('skeleton');
                    };
                    
                    // Si falla la carga
                    img.onerror = () => {
                        container.classList.remove('skeleton');
                        img.replaceWith(Object.assign(
                            document.createElement('div'),
                            {
                                className: 'g-fallback',
                                innerHTML: `<i class="fas fa-image"></i>`
                            }
                        ));
                    };
                    
                    // Limpiar el data-src
                    delete img.dataset.src;
                }
                
                // Dejar de observar este elemento
                observer.unobserve(container);
            }
        });
    }, {
        // Configurar cuándo se considera "visible"
        rootMargin: '50px', // Carga 50px antes de ser visible
        threshold: 0.1 // Se activa cuando el 10% es visible
    });

    // Observar todas las imágenes
    gridGaleria.querySelectorAll('.g-item').forEach(item => {
        window.galleryObserver.observe(item);
    });
}


// -----------------------INICIALIZACIÓN------
// solo ejecuta si existe seccion galeria en html
if(gridGaleria) {
    pintarFiltroGaleria();
    pintarGridGaleria();
}
// ==============================================
// LIGHTBOX UNIFICADO (galería + promos)
// ==============================================

// Elementos del lightbox
const ligthbox = document.getElementById('ligthBox');
const lbImg = document.getElementById('lbImg');
const lbCounter = document.getElementById('lbCounter');
const lbExtraInfo = document.getElementById('lbExtraInfo');

let idxActual = 0;
let modoLightbox = 'galeria'; // 'galeria' o 'promo'
let cargaActual = 0; // número de la última foto pedida (para ignorar cargas viejas)

// --------- Cargar una foto en el visor (galería y promos usan esta) ---------
// 1. Oculta la foto anterior y muestra el spinner.
// 2. Descarga la nueva en segundo plano.
// 3. Recién cuando terminó, la muestra.
// Si mientras tanto se pidió otra foto (ej: tocar "siguiente" rápido),
// la carga vieja se ignora y no pisa a la nueva.
function cargarEnLightbox(url, alt) {
    const miCarga = ++cargaActual;
    const contenido = lbImg.parentElement;

    lbImg.classList.remove('loaded');
    lbImg.classList.add('loading');
    contenido.classList.add('cargando');
    lbImg.alt = alt || '';

    const loader = new Image();
    loader.onload = () => {
        if (miCarga !== cargaActual) return; // llegó tarde: ya se pidió otra
        lbImg.src = url;
        lbImg.classList.remove('loading');
        lbImg.classList.add('loaded');
        contenido.classList.remove('cargando');
    };
    loader.onerror = () => {
        if (miCarga !== cargaActual) return;
        lbImg.src = './fail.webp';
        lbImg.classList.remove('loading');
        contenido.classList.remove('cargando');
    };
    loader.src = url;
}

// --------- Abrir en modo GALERÍA ---------
function abrirLigthbox(i) {
    if (!ligthbox) return;
    modoLightbox = 'galeria';
    idxActual = i;
    mostrarFoto();
    configurarModoGaleria();
    ligthbox.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// --------- Abrir en modo PROMO ---------
function abrirLightboxPromo(promoIndex) {
    const promo = promosActivas[promoIndex];
    if (!promo || !ligthbox) return;
    
    modoLightbox = 'promo';
    
    // Preparar imagen
    // Lightbox: foto grande
    let fotoUrl = promo.foto && promo.foto.trim() ? driveToDirect(promo.foto.trim(), 1600) : './fail.webp';
    
    cargarEnLightbox(fotoUrl, promo.nombre || 'Promo');
    
    configurarInfoPromo(promo, promoIndex);
    configurarModoPromo();
    
    ligthbox.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// --------- Configurar modo GALERÍA (con navegación) ---------
function configurarModoGaleria() {
    ligthbox.classList.remove('has-extra');
    lbExtraInfo.style.display = 'none';
    document.getElementById('lbPrev').style.display = '';
    document.getElementById('lbNext').style.display = '';
    lbCounter.style.display = '';
}

// --------- Configurar modo PROMO (sin navegación) ---------
function configurarModoPromo() {
    ligthbox.classList.add('has-extra');
    lbExtraInfo.style.display = 'block';
    document.getElementById('lbPrev').style.display = 'none';
    document.getElementById('lbNext').style.display = 'none';
    lbCounter.style.display = 'none';
}

// --------- Llenar info de la promo ---------
function configurarInfoPromo(promo, promoIndex) {
    let metaHtml = '';
    
    if (promo.codigo) {
        metaHtml += `
            <div class="lb-extra-meta-item">
                <i class="fas fa-tag"></i>
                <span>Código: <strong>${escapeHTML(promo.codigo)}</strong></span>
            </div>
        `;
    }
    
    if (promo.fin) {
        const fecha = new Date(promo.fin);
        if (!isNaN(fecha.getTime())) {
            const fechaFormateada = fecha.toLocaleDateString('es-AR', {
                day: '2-digit',
                month: 'short'
            });
            metaHtml += `
                <div class="lb-extra-meta-item">
                    <i class="fas fa-calendar"></i>
                    <span>Vence: ${fechaFormateada}</span>
                </div>
            `;
        }
    }
    
    const tipo = String(promo.tipo || '').toLowerCase();
    let tipoTexto = '';
    if (tipo === 'porcentaje') tipoTexto = `${promo.valor}% de descuento`;
    else if (tipo === 'monto') tipoTexto = `$${promo.valor} de descuento`;
    else if (tipo === 'combo') tipoTexto = 'Combo especial';
    else if (tipo === 'regalo') tipoTexto = 'Producto de regalo';
    else if (tipo.includes('x1')) tipoTexto = tipo.toUpperCase();
    
    if (tipoTexto) {
        metaHtml += `
            <div class="lb-extra-meta-item">
                <i class="fas fa-percent"></i>
                <span>${tipoTexto}</span>
            </div>
        `;
    }
    
    // Botones
    let actionsHtml = `
        <button class="lb-btn-apply" data-promo-index="${promoIndex}">
            <i class="fas fa-check"></i> Aplicar
        </button>
    `;
    
    if (tipo === 'combo' || tipo === 'regalo') {
        actionsHtml += `
            <button class="lb-btn-add" data-add-index="${promoIndex}">
                <i class="fas fa-cart-plus"></i> Agregar
            </button>
        `;
    }
    
    actionsHtml += `
        <button class="lb-btn-whatsapp" data-wa-index="${promoIndex}">
            <i class="fab fa-whatsapp"></i> WhatsApp
        </button>
    `;
    
    lbExtraInfo.innerHTML = `
        <h3>${escapeHTML(promo.nombre || 'Promo')}</h3>
        <p>${escapeHTML(promo.descripcion || promo.mensaje || 'Sin descripción')}</p>
        <div class="lb-extra-meta">${metaHtml}</div>
        <div class="lb-extra-actions">${actionsHtml}</div>
    `;
}

// --------- Cerrar lightbox (limpia todo) ---------
function cerrarLigthbox() {
    if (!ligthbox) return;
    ligthbox.classList.remove('show');
    ligthbox.classList.remove('has-extra');
    // Borrar la foto al cerrar: así nunca se ve la anterior al abrir otra
    cargaActual++; // cancela cualquier carga en curso
    lbImg.removeAttribute('src');
    lbImg.parentElement.classList.remove('cargando');
    document.body.style.overflow = '';
    modoLightbox = 'galeria';
    lbExtraInfo.style.display = 'none';
    document.getElementById('lbPrev').style.display = '';
    document.getElementById('lbNext').style.display = '';
    lbCounter.style.display = '';
}

// --------- Mostrar foto (solo galería) ---------
function mostrarFoto() {
    const f = visibles[idxActual];
    const directUrl = driveToDirect(f.img, 1600); // lightbox: foto grande
    
    cargarEnLightbox(directUrl, f.desc);
    lbCounter.textContent = `${idxActual + 1} / ${visibles.length}`;
}

// --------- Navegación (solo galería) ---------
function siguienteFoto() {
    if (modoLightbox !== 'galeria') return;
    idxActual = (idxActual + 1) % visibles.length;
    mostrarFoto();
}

function anteriorFoto() {
    if (modoLightbox !== 'galeria') return;
    idxActual = (idxActual - 1 + visibles.length) % visibles.length;
    mostrarFoto();
}

// --------- Event listeners ---------
document.getElementById('lbClose')?.addEventListener('click', cerrarLigthbox);
document.getElementById('lbNext')?.addEventListener('click', siguienteFoto);
document.getElementById('lbPrev')?.addEventListener('click', anteriorFoto);

ligthbox?.addEventListener('click', e => {
    if (e.target === ligthbox) cerrarLigthbox();
});

// --------- Teclado ---------
document.addEventListener('keydown', e => {
    if (!ligthbox?.classList.contains('show')) return;
    if (e.key === 'Escape') {
        cerrarLigthbox();
        return;
    }
    if (modoLightbox === 'galeria') {
        if (e.key === 'ArrowRight') siguienteFoto();
        if (e.key === 'ArrowLeft') anteriorFoto();
    }
});

// --------- Swipe (solo galería) ---------
let touchStartX = 0;
let touchStartY = 0;
ligthbox?.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
});

ligthbox?.addEventListener('touchend', e => {
    if (modoLightbox !== 'galeria') return;
    const diffX = e.changedTouches[0].screenX - touchStartX;
    const diffY = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(diffX) < Math.abs(diffY)) return;
    if (diffX > 50) anteriorFoto();
    if (diffX < -50) siguienteFoto();
});


//un listener en document para todos los click de la pagina
document.addEventListener('click', (e) => {
    // Early return si el click no es relevante
    const target = e.target;
    

    // Botón "Agregar al pedido" de las promos
    const addPromoBtn = target.closest('.btn-add-promo');
    if (addPromoBtn) {
        e.stopPropagation();
        agregarPromoAlCarrito(Number(addPromoBtn.dataset.addIndex));
        return;
    }

    // Botón "Pedir directo" por WhatsApp
    const waPromoBtn = target.closest('.btn-wa-promo');
    if (waPromoBtn) {
        e.stopPropagation();
        pedirPromoPorWhatsapp(Number(waPromoBtn.dataset.waIndex));
        return;
    }

    // Promo buttons
    const promoBtn = target.closest('.btn-apply-promo');
    if (promoBtn) {
        e.stopPropagation();
        aplicarPromoDesdeCard(Number(promoBtn.dataset.promoIndex));
        return;
    }

    // Botones de acción (+/-)
    const controlBtn = target.closest('[data-action]');
    if (controlBtn) {
        e.stopPropagation();
        const action = controlBtn.dataset.action;
        const id = controlBtn.dataset.id;
        if (action === 'add') addItem(id);
        else if (action === 'remove') removeItem(id);
        return;
    }

    // Categorías del menú
    const catItem = target.closest('.category-item');
    if (catItem?.closest('#categories-wrapper')) {
        document.querySelectorAll('#categories-wrapper .category-item')
            .forEach(el => el.classList.remove('active'));
        catItem.classList.add('active');
        
        const targetId = catItem.dataset.target;
        document.querySelectorAll('#menu .categoria').forEach(section => {
            section.style.display = (targetId === 'todas' || section.id === targetId) 
                ? 'block' : 'none';
        });
        return;
    }

    // Cards (toggle activa)
    const card = target.closest('.card');
    if (card) {
        card.classList.toggle('activa');
    }

    // Click en imagen de promo → abrir lightbox unificado
    const promoImg = target.closest('.promo-card img');
    if (promoImg) {
        e.stopPropagation();
        const promoCard = promoImg.closest('.promo-card');
        const anyBtn = promoCard.querySelector('[data-promo-index], [data-add-index]');
        if (anyBtn) {
            const index = Number(anyBtn.dataset.promoIndex || anyBtn.dataset.addIndex);
            abrirLightboxPromo(index);
        }
        return;
    }

    // Botones dentro del lightbox (modo promo)
    const lbApplyBtn = target.closest('.lb-btn-apply');
    if (lbApplyBtn) {
        e.stopPropagation();
        const index = Number(lbApplyBtn.dataset.promoIndex);
        aplicarPromoDesdeCard(index);
        cerrarLigthbox();
        return;
    }

    const lbAddBtn = target.closest('.lb-btn-add');
    if (lbAddBtn) {
        e.stopPropagation();
        const index = Number(lbAddBtn.dataset.addIndex);
        agregarPromoAlCarrito(index);
        cerrarLigthbox();
        return;
    }

    const lbWaBtn = target.closest('.lb-btn-whatsapp');
    if (lbWaBtn) {
        e.stopPropagation();
        const index = Number(lbWaBtn.dataset.waIndex);
        pedirPromoPorWhatsapp(index);
        cerrarLigthbox();
        return;
    }
});
document.addEventListener('DOMContentLoaded', () => {
    cargarMenu();
    cargarPromos();
});









// // Bloquear clic derecho
// document.addEventListener('contextmenu', e => e.preventDefault());

// // Bloquear teclas de inspección
// document.addEventListener('keydown', e => {
//   if (e.key === 'F12' || 
//      (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) || 
//      (e.ctrlKey && e.key === 'u')) {
//     e.preventDefault();
//   }
// });

