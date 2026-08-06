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
function actualizarEstado() {
    const badge = document.getElementById('restauranteStatus');
    if(!badge) return;

    const textoEstado = badge.badge.querySelector('.status-text');
    const indicator = badge.querySelector('.status-indicator');

    const ahora = new Date();
    const hora = ahora.getHours();
    console.log(hora)
    //Horario de atención
    const horaApertura = 19;
    const horaCierre = 23;

    const estaAbierto = hora >= horaApertura && hora < horaCierre;

}

setInterval(actualizarEstado,3600)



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
    return { count, total}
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

    const { total } = cartTotals();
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

    if (totalEl) totalEl.textContent = fmt(total);
    updateWhatsappLink(); // actualiza el link del botón de WhatsApp
}

// Arma el mensaje y la URL para enviar el pedido por WhatsApp
function updateWhatsappLink() {
    const entries = Object.entries(cart);
    const { total } = cartTotals();
    
    // Armamos el mensaje línea por línea
    let msg = "Hola! Quiero hacer este pedido:\n\n";
    entries.forEach(([id, qty]) => {
        const item = catalogo[id];
        if (item) msg += `• ${qty}x ${item.nombre} - ${fmt(item.precio * qty)}\n`;
    });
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



//un listener en document para todos los click de la pagina
document.addEventListener('click', (e) => {
    //delegación de eventos: detecta si se hizo click en un boton con data-action
    // (botones + / - de las cards y del carrito lateral)
    const controlsContainer = e.target.closest('.card-body-agregar');
    if(controlsContainer){
        // Si el click fue en un botón con data-action, ejecutamos la acción
        const controlBtn = e.target.closest('[data-action]');
        if(controlBtn){
            e.stopPropagation();
            const action = controlBtn.dataset.action;
            const id = controlBtn.dataset.id;
            if (action === 'add') addItem(id);
            else if (action === 'remove') removeItem(id);
        }
        // Salimos igual (no importa si fue en botón o en el contenedor)
        return; // 🛑 no ejecuta el toggle de la card
    }

    //busca el primer padre para arriba que tenga data-action 
    const controlBtn = e.target.closest('[data-action]');
        if(controlBtn){
            e.stopPropagation();
            const action = controlBtn.dataset.action;
            const id = controlBtn.dataset.id;
            if (action === 'add') addItem(id);
            else if (action === 'remove') removeItem(id);
        }
    // Busca si el clic fue dentro de una tarjeta
    // const card = e.target.closest('.card');
    // if (card) {
    //   card.classList.toggle('activa');
    // }
    
    // 2) ¿Click en botón de categoría?
    const catItem = e.target.closest('.category-item');
    if (catItem && catItem.closest('#categories-wrapper')) {
        // Quitamos "active" de todos los botones de categoría
        document.querySelectorAll('#categories-wrapper .category-item').forEach(el => el.classList.remove('active'));
        // Agregamos "active" solo al clickeado
        catItem.classList.add('active');

        const targetId = catItem.dataset.target; // "cat-pizzas" o "todas"
        // Mostramos/ocultamos cada categoría según el target
        document.querySelectorAll('#menu .categoria').forEach(section => {
            if (targetId === 'todas' || section.id === targetId) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
        return;
    }

    // 3) ¿Click en una card (fuera de los botones)?
    const card = e.target.closest('.card');
    if (card) {
        card.classList.toggle('activa'); // alterna la clase "activa"
    }
});
  

document.addEventListener('DOMContentLoaded', cargarMenu);



 