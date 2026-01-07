// ==========================================
//  AlmelaDENT v.1.0
//  Gestión de citas utilizando localStorage
// ===========================================

const STORAGE_KEY = "almela_dent";

const btnNuevaCita = document.getElementById("btnNuevaCita");
const btnReset = document.getElementById("btnReset");
const btnCerrarForm = document.getElementById('btnCerrarForm');
const formularioCita = document.getElementById("citaForm");
const tituloFormulario = document.getElementById("titulo-formulario");

class Cita {
    constructor(id, fechaHora, nombre, apellidos, dni, telefono, nacimiento, observaciones) {
        this.id = id;
        this.fechaHora = fechaHora;
        this.nombre = nombre;
        this.apellidos = apellidos;
        this.dni = dni;
        this.telefono = telefono;
        this.nacimiento = nacimiento;
        this.observaciones = observaciones;
    }
}

const leerCitas = () => {
    const citas = localStorage.getItem(STORAGE_KEY);

    if (!citas) {
        return [];
    }

    const citasParse = JSON.parse(citas);
    console.log(citasParse);

    //devolvemos objetos de tipo Cita
    return citasParse.map(c =>
        new Cita(
            Number(c.id),
            c.fechaHora,
            c.nombre,
            c.apellidos,
            c.dni,
            c.telefono,
            c.nacimiento,
            c.observaciones
        )
    );
}

const guardarCitas = (citas) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(citas));
}

const addCita = (cita) => {
    const citas = leerCitas();
    citas.push(cita);
    guardarCitas(citas);
    formularioCita.reset();
    pintarTablaCitas();
}

const editaCita = (cita) => {
    const citas = leerCitas();
    const index = citas.findIndex(c => c.id == cita.id);

    if (index === -1) {
        alert('Cita no encontrada');
        return;
    }

    citas[index] = cita;
    guardarCitas(citas);
    formularioCita.reset();
    document.getElementById('cita_id').value = 0;
    document.getElementById('btnGuardar').textContent = 'Nueva cita';
    document.getElementById('titulo-formulario').textContent = 'Nueva cita';
    pintarTablaCitas();
}

const editarCita = (id) => {
    const citas = leerCitas();
    const cita = citas.find(c => c.id === id);

    if (!cita) {
        alert('Cita no encontrada');
        return;
    }

    // Rellenar formulario
    document.getElementById('cita_id').value = cita.id;
    document.getElementById('fechaHora').value = cita.fechaHora;
    document.getElementById('dni').value = cita.dni;
    document.getElementById('nombre').value = cita.nombre;
    document.getElementById('apellidos').value = cita.apellidos;
    document.getElementById('fnac').value = cita.nacimiento;
    document.getElementById('telefono').value = cita.telefono;
    document.getElementById('obs').value = cita.observaciones || '';

    // Cambiar título y botón
    document.getElementById('titulo-formulario').textContent = 'Editar cita';
    document.getElementById('btnGuardar').textContent = 'Guardar cambios';

    // Mostrar formulario (por si estaba oculto)
    document.getElementById('formCita').classList.remove('hidden');

    // Limpiar errores previos
    limpiarErrores();

    // Subir suavemente al formulario
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

const borrarCita = (id) => {
    if (!confirm('¿Seguro que quieres eliminar esta cita?')) {
        return;
    }

    let citas = leerCitas();

    citas = citas.filter(c => c.id !== id);

    localStorage.setItem(STORAGE_KEY, JSON.stringify(citas));

    pintarTablaCitas();

    const citaIdForm = document.getElementById('cita_id').value;
    if (Number(citaIdForm) === id) {
        formularioCita.reset();
        document.getElementById('formCita').classList.add('hidden');
    }
}

// Validaciones

const fechaHoraNoAnterior = (fecha) => {
    const ahora = new Date();
    const fechaInput = new Date(fecha);

    return fechaInput >= ahora;
}

const validarFormulario = () => {
    limpiarErrores();

    let ok = true;

    const fechaHora = document.getElementById('fechaHora').value;
    const dni = document.getElementById('dni').value.trim().toUpperCase();
    const nombre = document.getElementById('nombre').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const fnac = document.getElementById('fnac').value;
    const telefono = document.getElementById('telefono').value.trim();

    if (!fechaHora || !fechaHoraNoAnterior(fechaHora)) {
        setError('fechaHora', 'La fecha no puede ser posterior al dia de hoy');
        ok = false;
    }

    if (nombre.length < 2) {
        setError('nombre', 'Obligatorio (≥2 caracteres)');
        ok = false;
    }

    if (apellidos.length < 2) {
        setError('apellidos', 'Obligatorio (≥2 caracteres)');
        ok = false;
    }

    if (!validaDNI(dni)) {
        setError('dni', 'DNI inválido (12345678Z)');
        ok = false;
    }

    if (!/^\d{9}$/.test(telefono)) {
        setError('telefono', 'Introduce 9 dígitos');
        ok = false;
    }

    if (!fnac) {
        setError('fnac', 'Obligatorio');
        ok = false;
    } else {
        const f = new Date(fnac);
        if (f > new Date()) {
            setError('fnac', 'La fecha de nacimiento no puede ser en el futuro');
            ok = false;
        }
    }

    return ok;
}

const validaDNI = (dni) => {
    const re = /^([0-9]{8})([TRWAGMYFPDXBNJZSQVHLCKE])$/i;
    const m = dni.toUpperCase().match(re);
    if (!m) return false;
    const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
    const idx = parseInt(m[1], 10) % 23;
    return letras[idx] === m[2];
}

const limpiarErrores = () => {
    const mensajesError = document.querySelectorAll('.error-msg');
    const camposFormulario = document.querySelectorAll('input, textarea, select');

    mensajesError.forEach(mensaje => {
        mensaje.textContent = '';
    });

    camposFormulario.forEach(campo => {
        campo.classList.remove('is-invalid');
    });
}

const setError = (id, msg) => {
    const input = document.getElementById(id);
    const box = document.querySelector(`[data-error-for="${id}"]`);
    input.classList.add('is-invalid');
    if (box) box.textContent = msg;
}

const parsearFecha = (fecha) => {
    const [fechaParte, horaParte] = fecha.split("T");
    const [anio, mes, dia] = fechaParte.split("-");
    const [hora, minuto] = horaParte.split(":");

    return `${dia}/${mes}/${anio} ${hora}:${minuto}`;
}

// Tabla principal

const pintarTablaCitas = () => {
    const cuerpo = document.getElementById('cuerpoTabla');
    cuerpo.innerHTML = '';

    const citas = leerCitas();

    if (citas.length === 0) {
        cuerpo.innerHTML = `
      <tr>
        <td colspan="8" style="text-align:center; font-style:italic;">
          No hay ninguna cita registrada
        </td>
      </tr>`;
        return;
    }

    // ordenar por fecha y hora
    citas.sort((a, b) => new Date(a.fechaHora) - new Date(b.fechaHora));

    citas.forEach(cita => {
        const fechaCita = new Date(cita.fechaHora);
        const fecha = fechaCita.toLocaleDateString('es-ES');
        const hora = fechaCita.toLocaleTimeString('es-ES', {
            hour: '2-digit',
            minute: '2-digit'
        });

        const [anio, mes, dia] = cita.nacimiento.split("-");
        const fila = document.createElement('tr');

        fila.innerHTML = `
      <td>${fecha}</td>
      <td>${hora}</td>
      <td>${cita.apellidos}, ${cita.nombre}</td>
      <td>${cita.dni}</td>
      <td>${dia}/${mes}/${anio}</td>
      <td>${cita.telefono}</td>
      <td>${cita.observaciones || ''}</td>
      <td>
        <button class="btn btn-secondary" onclick="editarCita(${cita.id})"><i class="fa-solid fa-pen"></i></button>
        <button class="btn btn-danger" onclick="borrarCita(${cita.id})"><i class="fa-solid fa-trash"></i></button>
      </td>
    `;

        cuerpo.appendChild(fila);
    });
}

// Eventos
btnNuevaCita.addEventListener('click', () => {
    tituloFormulario.textContent = 'Nueva cita';
    document.getElementById("formCita").classList.toggle("hidden");
    document.getElementById("formCita").scrollIntoView({ behavior: "smooth" });
});

btnReset.addEventListener('click', (e) => {
    e.preventDefault();
    formularioCita.reset();
    limpiarErrores();
    document.getElementById('cita_id').value = 0;
});

btnCerrarForm.addEventListener('click', () => {
    document.getElementById("formCita").classList.add('hidden');
});

formularioCita.addEventListener('submit', (e) => {
    console.log(`Validando formulario....`);
    e.preventDefault();
    if (!validarFormulario()) return;
    console.log(`Formulario validado`);

    const fechaHora = document.getElementById('fechaHora').value;
    const dni = document.getElementById('dni').value.trim().toUpperCase();
    const nombre = document.getElementById('nombre').value.trim();
    const apellidos = document.getElementById('apellidos').value.trim();
    const nacimiento = document.getElementById('fnac').value;
    const telefono = document.getElementById('telefono').value.trim();
    const observaciones = document.getElementById('obs').value;
    const citaId = document.getElementById('cita_id').value;

    const cita_id = (citaId == 0) ? Date.now() : citaId;

    const cita = {
        id: cita_id,
        fechaHora,
        dni,
        nombre,
        apellidos,
        nacimiento,
        telefono,
        observaciones
    }

    if (citaId == 0) {
        addCita(cita);
    } else {
        editaCita(cita);
    }
});

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
    console.log(leerCitas());
    pintarTablaCitas();
});