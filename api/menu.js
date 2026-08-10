import dns from 'dns';

// Solución al bug de IPv6 en Windows local: fuerza IPv4 en fetch nativo
dns.setDefaultResultOrder('ipv4first');

export default async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHe
    ader('Content-Type', 'application/json');
    
    // Cachea 60s en CDN Vercel (servido en ms) y revalida en fondo
    res.setHeader('Cache-Control', 's-maxage=60, stale-while-revalidate=300');

    // Cambiar por GOOGLE_PROMOS_URL en api/promos.js
    const CSV_URL = process.env.GOOGLE_SHEETS_URL;

    if (!CSV_URL) {
        return res.status(500).json({ 
            success: false, 
            error: 'Variable de entorno no configurada' 
        });
    }

    try {
        // fetch nativo de Node sigue redirects (307) automáticamente
        const response = await fetch(CSV_URL, {
            headers: { 'User-Agent': 'Mozilla/5.0' },
            redirect: 'follow'
        });

        if (!response.ok) {
            throw new Error(`Google Sheets devolvió status ${response.status}`);
        }

        const texto = await response.text();
        const items = parsearCSV(texto);

        return res.status(200).json({
            success: true,
            data: items,
            count: items.length,
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        return res.status(500).json({ 
            success: false, 
            error: error.message || 'Error procesando solicitud' 
        });
    }
}

function parsearCSV(texto) {
    if (!texto || !texto.trim()) return [];

    const lineas = texto
        .replace(/\r/g, '')
        .split('\n')
        .map(l => l.trim())
        .filter(l => l !== '' && l !== '"""' && l !== '""');

    if (lineas.length < 2) return [];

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
        resultado.push(celda.trim().replace(/^"|"$/g, ''));
        return resultado;
    };

    const encabezados = splitCSV(lineas[0]).map(h => h.toLowerCase().trim());
    const resultados = [];

    for (let i = 1; i < lineas.length; i++) {
        const valores = splitCSV(lineas[i]);
        if (valores.length === 0) continue;

        const fila = {};
        encabezados.forEach((key, index) => {
            if (key) fila[key] = valores[index] ? valores[index].trim() : '';
        });

        if (fila.precio) {
            const rawPrecio = String(fila.precio);
            const precioLimpio = rawPrecio.replace('$', '').replace(/\./g, '').replace(',', '.');
            fila.precio = parseFloat(precioLimpio) || 0;
        }

        if (fila.nombre && fila.nombre.length > 0) {
            resultados.push(fila);
        }
    }

    return resultados;
}