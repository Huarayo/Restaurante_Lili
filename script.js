//Scripts específicos si una pagina tien logica única

//=============================
// MOSTRAR MENU CARTA
//=============================

const WHATSAPP = "542613028655";

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSNwiSqg9U6SwSeoTX48G-X8dKTEIFCO-8XmOHdj8XhY-V8CG8YsnAwMcMtYeZEYM4byjKGG_uylrpG/pub?gid=0&single=true&output=csv';

const CACHE_KEY = 'menu_cache';
const CACHE_TIME_KEY = 'menu_cache_time';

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
const HORARIOS_SEMANA = {
    0: null,                                      // Domingo cerrado
    1: { abre: 19 * 60, cierra: 24 * 60 + 30 },   // Lunes 19:00-00:30
    2: { abre: 19 * 60, cierra: 24 * 60 + 30 },   // Martes
    3: { abre: 19 * 60, cierra: 24 * 60 + 30 },   // Miércoles
    4: { abre: 19 * 60, cierra: 24 * 60 + 30 },   // Jueves
    5: { abre: 19 * 60, cierra: 24 * 60 + 90 },   // Viernes 19:00-01:30
    6: { abre: 10 * 60, cierra: 24 * 60 + 90 },   // Sábado 19:00-01:30
};

const NOMBRES_DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const DIRECCION_RESTAURANTE = "Severo del Castillo 4297";

// Convierte minutos a formato "HH:MM" (ej: 1140 → "19:00")
function fmtHora(mins) {
    const h = Math.floor((mins % (24 * 60)) / 60);
    const m = mins % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// ¿Estamos abiertos AHORA? (maneja cierre pasada medianoche)
function estaAbiertoAhora() {
    const ahora = new Date();
    const diaSemana = ahora.getDay();
    const horarioDia = HORARIOS_SEMANA[diaSemana];

    if (!horarioDia) {
        return { abierto: false, horario: null, dia: diaSemana };
    }

    const minAhora = ahora.getHours() * 60 + ahora.getMinutes();
    const cruzaMedianoche = horarioDia.cierra > 24 * 60;
    const cierraNormalizado = cruzaMedianoche ? horarioDia.cierra - 24 * 60 : horarioDia.cierra;

    let abierto;
    if (cruzaMedianoche) {
        abierto = minAhora >= horarioDia.abre || minAhora <= cierraNormalizado;
    } else {
        abierto = minAhora >= horarioDia.abre && minAhora <= horarioDia.cierra;
    }

    return { abierto, horario: horarioDia, dia: diaSemana };
}


//=============================
// MENU HAMBURGUESA
//=============================

const navToggle = document.getElementById('navToggle');
const navLinks = document.getElementById('navLinks');
const nav = document.querySelector('.nav');
navToggle.addEventListener('click', function() {
    this.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.classList.toggle('no-scroll');
});
window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 80);
})
document.querySelectorAll('.nav-link').forEach(function(link) {
    link.addEventListener('click', function() {
        navToggle.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.classList.remove('no-scroll');
    });
});


//============================
//HORARIO ABIERTO
//============================
//============================
//HORARIO ABIERTO (HERO + CONTACTO)
//============================
// Actualiza el badge del HERO (arriba)
function actualizarEstado() {
    const badge = document.getElementById('restaurantStatus');
    if(!badge) return;

    const textoEstado = badge.querySelector('.status-text');
    const indicator = badge.querySelector('.status-indicator');

    const { abierto } = estaAbiertoAhora();

    if(abierto) {
        textoEstado.textContent = "Abierto ahora";
        indicator.style.background = '#10B981';
    } else {
        textoEstado.textContent = "Cerrado";
        indicator.style.background = '#EF4444';
        indicator.style.animation = 'none'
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

    horarioHoyEl.textContent = hHoy
        ? `Hoy: ${fmtHora(hHoy.abre)} a ${fmtHora(hHoy.cierra)}`
        : 'Hoy: cerrado';

    listaEl.innerHTML = Object.keys(HORARIOS_SEMANA).map(dia => {
        const h = HORARIOS_SEMANA[dia];
        const esHoy = parseInt(dia) === diaHoy;
        return `<div class="horario-fila ${esHoy ? 'hoy' : ''}">
            <span>${NOMBRES_DIAS[dia]}</span>
            <span>${h ? fmtHora(h.abre) + ' – ' + fmtHora(h.cierra) : 'Cerrado'}</span>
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

function renderizarMenu(productos) {
    const contenedor = document.getElementById('menu');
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
            
            let fotoUrl = p.foto && p.foto.trim() ? p.foto.trim() : './fail.png';

            if(fotoUrl.includes('drive.google.com')) {
                const match = fotoUrl.match(/\/d\/([^\/]+)/)
                if(match && match[1]) {
                    fotoUrl = `https://lh3.googleusercontent.com/d/${match[1]}`;
                }
            }

            if(!fotoUrl) {
                fotoUrl = './fail.png'
            }

            htmlMenu += `
                <div class="card">
                    <div class="card-body">
                        <div class="card-body-plato">
                            
                            <div class="row">
                                <h3>${escapeHTML(p.nombre)}</h3>
                                
                                <span class="leader"> </span>
                                <div class="precio">$${p.precio.toLocaleString('es-AR')}</div>
                            </div>
                            <div class="row-desc">
                                <div class="descripcion">${escapeHTML(p.descripcion || '')}</div>
                            </div>
                        
                        </div> 

                        
                        <div class="card-body-agregar" id="controls-${p.id}"></div>
                    </div>
                   
                    <img src="${fotoUrl}" 
                         alt="${escapeHTML(p.nombre)}" 
                         loading="lazy"
                         onerror="this.onerror=null; this.src='./fail.png'">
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
    const qty = cart[id] || 0; //cantidad actual o 0 si no existe

    if(qty == 0) {
        //solo boton + si no hay nada en el carrito
        // data-action y data-id sirviran para delegación de eventos
        el.innerHTML = `<button class="btn-add" data-action="add" data-id=${id}>+</button>`
    } else {
        // si existe algo en carrito
        el.innerHTML=`
            <div class="qty-box">
                <button data-action="remove" data-id="${id}">-<button>
                <span class="qty-num">${qty}</span>
                <button data-action="add" data-id="${id}">+</button>
            </div>
        `
    }
}

//Agregar unidad
function addItem(id) {
    //si no existe -> arranca en 0. Si existe, suma 1.
    try {
        cart[id] = (cart[id] || 0) + 1;

       
        renderControls(id);
    
            
        renderCartBar();
        
        renderDrawer();

    }catch (error) {
        console.log(error)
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
                        🎉 Código: <strong>${escapeHTML(codigoAplicado.codigo)}</strong>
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
    const contenedor = document.getElementById('menu');
    const mensajeOffline = document.getElementById('mensaje-offline');

    if (!contenedor) return;

    // 1. Cargar desde LocalStorage para mostrar rápido //no es cache no confundir(se carga automatico)
    const cacheData = localStorage.getItem(CACHE_KEY);//buscar datos guardados
    let hayCache = false;

    if (cacheData) {//si hay datos guardados...
        try {
            // lo convierte de texto a objeto
            const productos = JSON.parse(cacheData);
            if (productos && productos.length > 0) {
                renderizarMenu(productos); //muestra el menú rapidisimo
                hayCache = true; //marcar que hay cache
            }
        } catch (e) {
            console.error('Error en caché:', e);
        }
    }

    // 2. Fetch Google Sheets
    try {
        const respuesta = await fetch(CSV_URL);
        if (!respuesta.ok) throw new Error(`HTTP Error ${respuesta.status}`);

        const texto = await respuesta.text();
        const productos = parsearCSV(texto);

        if (productos && productos.length > 0) {
            localStorage.setItem(CACHE_KEY, JSON.stringify(productos));
            localStorage.setItem(CACHE_TIME_KEY, Date.now().toString());

            renderizarMenu(productos);
            if (mensajeOffline) mensajeOffline.style.display = 'none';
        } else {
            throw new Error('Sin datos en el archivo cargado.');
        }
    } catch (error) {
        console.error('Error al cargar datos:', error.message);

        if (!hayCache) {
            contenedor.innerHTML = `
                <div class="error">
                    ⚠️ No se pudo cargar el menú.<br>
                    Verificá la  de Google o tu conexión a internet.
                </div>
            `;
        } else if (mensajeOffline) {
            mensajeOffline.style.display = 'block';
        }
    }


    renderCartBar();
    renderDrawer();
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
// PROMOS
// =============================




// ==============================
// PROMOS
// ==============================

const PROMO_CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSNwiSqg9U6SwSeoTX48G-X8dKTEIFCO-8XmOHdj8XhY-V8CG8YsnAwMcMtYeZEYM4byjKGG_uylrpG/pub?gid=1601814364&single=true&output=csv';
const PROMO_CACHE_KEY = 'promo_cache';

let promosActivas = [];
let codigoAplicado = null;


async function cargarPromos() {
    const cacheData = localStorage.getItem(PROMO_CACHE_KEY);

    // Usa cache para mostrar rápido
    if (cacheData) {
        try {
            procesarPromos(JSON.parse(cacheData));
        } catch (e) {
            console.error('Error cache promos:', e);
        }
    }

    try {
        const respuesta = await fetch(PROMO_CSV_URL);
        console.log(respuesta)
        if (!respuesta.ok) throw new Error(`HTTP Error ${respuesta.status}`);

        const texto = await respuesta.text();
        const promos = parsearCSV(texto);

        if (promos && promos.length > 0) {
            localStorage.setItem(PROMO_CACHE_KEY, JSON.stringify(promos));
            procesarPromos(promos);
        }
    } catch (error) {
        console.error('Error al cargar promos:', error.message);
    }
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
        let fotoUrl = promo.foto && promo.foto.trim() ? promo.foto.trim() : './fail.png';

        // Convierte links de Google Drive a imagen directa
        if (fotoUrl.includes('drive.google.com')) {
            const match = fotoUrl.match(/\/d\/([^\/]+)/);
            if (match && match[1]) {
                fotoUrl = `https://lh3.googleusercontent.com/d/${match[1]}`;
            }
        }

        const valor = parseFloat(promo.valor) || 0; //convertir a entero
        const tipo = String(promo.tipo || '').toLowerCase(); //comparar en minuscula

        let badge = '';

        //Segun el tipo, mostramos texto diferente
        if (tipo === 'porcentaje') badge = `${valor}% OFF`;
        if (tipo === 'monto') badge = `-${fmt(valor)}`;
        if (tipo === 'combo') badge = 'COMBO';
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
            const partes = String(promo.productos || '')
            .split(',')
            .map(n => n.trim().toLowerCase())
            .filter(p => p !== '');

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

        //comparar si el codigo de la promo es igual al código aplicado
        const aplicada = codigoAplicado && codigoAplicado.codigo === promo.codigo;


        html += `
            <div class="promo-card ${aplicada ? 'promo-aplicada' : ''}">
                <div class="promo-badge">${badge}</div>

                <img src="${fotoUrl}" 
                     alt="${escapeHTML(promo.nombre || '')}" 
                     loading="lazy"
                     onerror="this.onerror=null; this.src='./fail.png'">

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
                                <div class="promo-code-display-name">
                                    Código: <strong>${escapeHTML(promo.codigo || '')}</strong>
                                </div>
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
    // Si no hay promo aplicada, el descuento es 0
    if (!codigoAplicado) return 0;

    // Convertimos el tipo a minúsculas para comparar fácil
    // Ej: "Porcentaje" → "porcentaje"
    const tipo = String(codigoAplicado.tipo || '').toLowerCase();

    // Si es un COMBO, usamos función especial
    if (tipo === 'combo') {
        return descuentoCombo();
    }
        
    // 2x1, 3x1, etc: el número antes de "x1" es el N
    if (tipo.includes('x1')) {
        const n = parseInt(tipo) || 2;
        return descuentoNx1(n);
    }
    // ====================
    // PORCENTAJE O MONTO
    // ====================

    // Sacamos el valor numérico (ej: 20 o 500)
    // Si no hay valor, usamos 0 para que no rompa
    const valor = parseFloat(codigoAplicado.valor) || 0;

    // Sacamos la categoría a la que aplica (ej: "Pizzas")
    // .trim() saca espacios, .toLowerCase() pasa a minúsculas
    const categoria = String(codigoAplicado.categoria || '').trim().toLowerCase();

    // Acá vamos a sumar SOLO los productos que entran en el descuento
    let totalAplicable = 0;

    // Object.entries(cart) convierte el carrito en array:
    // { prod1: 2, prod2: 1 } → [['prod1', 2], ['prod2', 1]]
    Object.entries(cart).forEach(([id, qty]) => {
        const item = catalogo[id];  // Buscamos el producto en el catálogo
        if (!item) return;          // Si no existe, saltamos

        // Categoría del producto (ej: "pizzas")
        const catItem = String(item.categoria || '').trim().toLowerCase();

        // ¿Este producto entra en el descuento?
        // - Si categoria está vacía → aplica a TODO
        // - Si categoria es "todo" → aplica a TODO
        // - Si coincide con la del producto → aplica
        if (!categoria || categoria === 'todo' || catItem === categoria) {
            totalAplicable += qty * item.precio;  // Sumamos al total
        }
    });

    // Según el tipo, calculamos el descuento final
    if (tipo === 'porcentaje') {
        // Ej: 20% de $10.000 = $2.000
        return totalAplicable * (valor / 100);
    }
    
    if (tipo === 'monto') {
        // Ej: descuento de $500, pero si el total es $300, 
        // Math.min devuelve el menor: $300
        // (no podemos descontar más de lo que cuesta)
        return Math.min(valor, totalAplicable);
    }

    return 0;
}


function descuentoCombo() {

    // Convertimos "milanesa,papas,coca" en array:
    // ["milanesa", "papas", "coca"]
    const partes = String(codigoAplicado.productos || '')
        .split(',')                    // Separa por comas
        .map(n => n.trim().toLowerCase())  // Limpia espacios y minúsculas
        .filter(n => n !== '');        // Saca los vacíos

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

function driveToDirect(url) {
    if ( !url) return ''; //si no hay URL

    if(url.includes('drive.google.com')){

        //Esta regex extrae el ID del archivo( /d/ y /view)
        const match = url.match(/\/d\/([^\/]+)/);

        if (match && match[1]) {
            return `https://lh3.googleusercontent.com/d/${match[1]}`;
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
    { img: "https://drive.google.com/file/d/1nr4d0-CbadUDo5Jdxx2RrxZ38epTKV-R/view?usp=drive_link", cat: "ambiente", desc: "El salón principal", size: "big",   icono: "fa-store" },
    { img: "https://drive.google.com/file/d/1zauxhOmR_AXb7oURBD6MbftTFgabEIP9/view?usp=drive_link", cat: "platos",   desc: "Pizza Napolitana",    size: "",      icono: "fa-pizza-slice" },
    { img: "https://drive.google.com/file/d/1_PiWyu7mFRy6kY-MEhR4o3v9W1HP9ido/view?usp=drive_link", cat: "platos",   desc: "Pastas caseras",      size: "tall",  icono: "fa-utensils" },
    { img: "https://drive.google.com/file/d/1zauxhOmR_AXb7oURBD6MbftTFgabEIP9/view?usp=drive_link", cat: "ambiente", desc: "La barra",            size: "wide",  icono: "fa-wine-glass" },
    { img: "https://drive.google.com/file/d/1lIr_8T-oDTIqU7xwIL8Jzia7m3_BIuZ9/view?usp=drive_link", cat: "equipo",   desc: "Nuestro equipo",      size: "",      icono: "fa-users" },
    // { img: "https://drive.google.com/file/d/TU_ID_6/view", cat: "platos",   desc: "Postre de la casa",   size: "",      icono: "fa-ice-cream" },
    // { img: "https://drive.google.com/file/d/TU_ID_7/view", cat: "ambiente", desc: "La entrada",          size: "wide",  icono: "fa-door-open" },
    // { img: "https://drive.google.com/file/d/TU_ID_8/view", cat: "ambiente", desc: "Mesas al aire libre", size: "",      icono: "fa-chair" },
];


// --- Array de categorias para los filtros
// los botones de filtro que aparecen arriba de la galeria
const categoriasGaleria = [
    { id: "todos", label: "Todos"},
    { id: "ambiente", label: "Ambiente"},
    { id: "platos", label: "Platos"},
    { id: "equipo", label: "Equipo"},
    { id: "cantantes", label: "Cantantes"}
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
            <img data-src="${driveToDirect(f.img)}" alt="${f.desc}" loading="lazy"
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
// LIGTHBOX (visor de imagenes en grande)
// ==============================================


// Elementos del ligthbox
const ligthbox = document.getElementById('ligthBox');
const lbImg = document.getElementById('lbImg');
// const lbDesc = document.getElementById('lbDesc');
// const lbCat = document.getElementById('lbCat');
const lbCounter = document.getElementById('lbCounter')
let idxActual = 0;


// ---------------Abrir el ligthbox
function abrirLigthbox(i) {
    if(!ligthbox) return; //si no existe elemento
    idxActual = i;      //guardamos que foto se clickeo
    mostrarFoto();      // mostramos esa foto
    ligthbox.classList.add('show');  //Mostramos esa foto
    document.body.style.overflow = 'hidden'; // bloquear scroll
}

function cerrarLigthbox() {
    if(!ligthbox) return;
    ligthbox.classList.remove('show');
    document.body.style.overflow = ''; // Desbloquear scroll
}

function mostrarFoto() {
    const f = visibles[idxActual];
    const directUrl = driveToDirect(f.img);
    
    // Mostrar loading state
    lbImg.classList.add('loading');
    
    // Precargar la imagen
    const imgLoader = new Image();
    imgLoader.onload = () => {
        lbImg.src = directUrl;
        lbImg.classList.remove('loading');
        lbImg.classList.add('loaded');
    };
    imgLoader.onerror = () => {
        lbImg.src = './fail.png';
        lbImg.classList.remove('loading');
    };
    imgLoader.src = directUrl;
    
    lbImg.alt = f.desc;
    // lbDesc.textContent = f.desc;
    // lbCat.textContent = f.cat;
    lbCounter.textContent = `${idxActual + 1} / ${visibles.length}`;
}

//------------Ir siguiente foto ----------
function siguienteFoto() {
    // Usamos módulo para volver al inicio cuando llegamos al final
    idxActual = (idxActual + 1) % visibles.length;
    mostrarFoto();
}

//-----------Ir a la foto anterior --------
function anteriorFoto() {
    //sumamos length antes de restar para evitar numero negativos
    idxActual = (idxActual - 1 + visibles.length) % visibles.length;
    mostrarFoto();

}

//---------- EVENTOS DEL LIGTHBOX--------
//no llamar directo. fuciones por referencia
document.getElementById('lbClose')?.addEventListener('click', cerrarLigthbox)
document.getElementById('lbNext')?.addEventListener('click', siguienteFoto);
document.getElementById('lbPrev')?.addEventListener('click', anteriorFoto)

// ---------- TECLADO ----------
// Atajos de teclado cuando el lightbox está abierto
document.addEventListener('keydown', e => {
    if (!ligthbox.classList.contains('show')) return;  // Solo si el lightbox está visible
    
    if (e.key === 'Escape') cerrarLightbox();      // ESC cierra
    if (e.key === 'ArrowRight') siguienteFoto();   // Flecha derecha → siguiente
    if (e.key === 'ArrowLeft') anteriorFoto();     // Flecha izquierda → anterior
});

// ------------ SWIPE EN MOBILE ---------------------
//detectar gestos de swipe izquierda/derecha en el ligthbox
let touchStartX = 0; // donde empezó el dedo

//cuando el dedo toca la pantalla
ligthbox?.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].screenX; // guardamos la posicion x
});

//cuando el dedo se levanta de la pantalla 
ligthbox?.addEventListener('touchend', e => {
    const diff = e.changedTouches[0].screenX - touchStartX

    // si se movió mas de 50px a la derecha -> foto anterior
    if(diff > 50) anteriorFoto();

    //si se movió más de 50 pixeles a la izquierda -> foto siguiente
    if(diff < -50) siguienteFoto()
})



//un listener en document para todos los click de la pagina
document.addEventListener('click', (e) => {
    // Early return si el click no es relevante
    const target = e.target;
    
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
});
document.addEventListener('DOMContentLoaded', () => {
    cargarMenu();
    cargarPromos();
});