// ============================================
// ELEMENTOS DEL DOM
// ============================================

const elementos = {
  hamburger: document.getElementById('hamburger'),
  navMenu: document.getElementById('navMenu'),
  form: document.getElementById('formCotizacion'),
  mensajeExito: document.getElementById('mensajeExito'),
  charCount: document.getElementById('charCount'),
  comentarios: document.getElementById('comentarios'),
  inputs: {
    nombre: document.getElementById('nombre'),
    email: document.getElementById('email'),
    telefono: document.getElementById('telefono'),
    destino: document.getElementById('destino'),
    personas: document.getElementById('personas'),
    fechaSalida: document.getElementById('fechaSalida'),
    fechaRegreso: document.getElementById('fechaRegreso'),
  },
};

// ============================================
// CLASE GESTORA DE COTIZACIONES
// ============================================

class GestorCotizaciones {
  constructor() {
    this.cotizaciones = this.cargarLocalStorage();
    this.inicializar();
  }

  inicializar() {
    this.configurarMenu();
    this.configurarScroll();
    this.configurarFormulario();
    this.configurarContador();
    this.establecerFechaMinima();
  }

  // === MENÚ ===
  configurarMenu() {
    elementos.hamburger?.addEventListener('click', () => {
      elementos.navMenu?.classList.toggle('active');
    });

    document.querySelectorAll('.nav-menu a').forEach((link) => {
      link.addEventListener('click', () => {
        elementos.navMenu?.classList.remove('active');
      });
    });
  }

  // === SCROLL SUAVE ===
  configurarScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const target = document.querySelector(anchor.getAttribute('href'));
        if (target) {
          const navHeight =
            document.querySelector('.navbar')?.offsetHeight || 0;
          window.scrollTo({
            top: target.offsetTop - navHeight,
            behavior: 'smooth',
          });
        }
      });
    });
  }

  // === FORMULARIO ===
  configurarFormulario() {
    // Validación en tiempo real
    Object.values(elementos.inputs).forEach((input) => {
      input?.addEventListener('blur', () => this.validarCampo(input));
      input?.addEventListener('input', () => this.limpiarError(input));
    });

    // Envío
    elementos.form?.addEventListener('submit', (e) => this.enviarFormulario(e));
  }

  configurarContador() {
    elementos.comentarios?.addEventListener('input', (e) => {
      elementos.charCount.textContent = e.target.value.length;
    });
  }

  establecerFechaMinima() {
    const hoy = new Date();
    const manana = new Date(hoy);
    manana.setDate(hoy.getDate() + 1);
    const fechaMin = manana.toISOString().split('T')[0];

    elementos.inputs.fechaSalida?.setAttribute('min', fechaMin);
    elementos.inputs.fechaRegreso?.setAttribute('min', fechaMin);
  }

  // === VALIDACIONES ===
  validarCampo(input) {
    const valor = input.value.trim();
    const id = input.id;

    switch (id) {
      case 'nombre':
        return this.validarNombre(input, valor);
      case 'email':
        return this.validarEmail(input, valor);
      case 'telefono':
        return this.validarTelefono(input, valor);
      case 'destino':
      case 'personas':
        return this.validarSeleccion(input, valor);
      case 'fechaSalida':
        return this.validarFechaSalida(input, valor);
      case 'fechaRegreso':
        return this.validarFechaRegreso(input, valor);
      default:
        return true;
    }
  }

  validarNombre(input, valor) {
    if (!valor) {
      this.mostrarError(input, 'El nombre es obligatorio');
      return false;
    }
    if (valor.length < 3) {
      this.mostrarError(input, 'Mínimo 3 caracteres');
      return false;
    }
    if (!/^[a-záéíóúñ\s]+$/i.test(valor)) {
      this.mostrarError(input, 'Solo letras y espacios');
      return false;
    }
    this.limpiarError(input);
    return true;
  }

  validarEmail(input, valor) {
    if (!valor) {
      this.mostrarError(input, 'El email es obligatorio');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
      this.mostrarError(input, 'Email inválido');
      return false;
    }
    this.limpiarError(input);
    return true;
  }

  validarTelefono(input, valor) {
    if (!valor) {
      this.mostrarError(input, 'El teléfono es obligatorio');
      return false;
    }
    const telefonoLimpio = valor.replace(/-/g, '');
    if (!/^[267]\d{7}$/.test(telefonoLimpio)) {
      this.mostrarError(input, 'Formato: 7XXX-XXXX');
      return false;
    }
    this.limpiarError(input);
    return true;
  }

  validarSeleccion(input, valor) {
    if (!valor) {
      this.mostrarError(input, 'Selecciona una opción');
      return false;
    }
    this.limpiarError(input);
    return true;
  }

  validarFechaSalida(input, valor) {
    if (!valor) {
      this.mostrarError(input, 'La fecha es obligatoria');
      return false;
    }

    const fechaSalida = new Date(valor + 'T00:00:00');
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (fechaSalida <= hoy) {
      this.mostrarError(input, 'Debe ser al menos mañana');
      return false;
    }

    this.limpiarError(input);
    return true;
  }

  validarFechaRegreso(input, valor) {
    if (!valor) {
      this.mostrarError(input, 'La fecha es obligatoria');
      return false;
    }

    const fechaRegreso = new Date(valor + 'T00:00:00');
    const fechaSalida = new Date(
      elementos.inputs.fechaSalida.value + 'T00:00:00',
    );

    if (fechaRegreso <= fechaSalida) {
      this.mostrarError(input, 'Debe ser posterior a la salida');
      return false;
    }

    this.limpiarError(input);
    return true;
  }

  mostrarError(input, mensaje) {
    const grupo = input.closest('.form-group');
    grupo.classList.add('error');
    const errorSpan = grupo.querySelector('.error');
    if (errorSpan) errorSpan.textContent = mensaje;
  }

  limpiarError(input) {
    const grupo = input.closest('.form-group');
    grupo.classList.remove('error');
  }

  // === ENVÍO ===
  enviarFormulario(e) {
    e.preventDefault();

    // Validar todos los campos
    const valido = Object.values(elementos.inputs).every((input) =>
      this.validarCampo(input),
    );

    if (!valido) {
      const primerError = document.querySelector('.form-group.error');
      primerError?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Crear cotización
    const cotizacion = {
      id: Date.now(),
      nombre: elementos.inputs.nombre.value.trim(),
      email: elementos.inputs.email.value.trim(),
      telefono: elementos.inputs.telefono.value.trim(),
      destino: elementos.inputs.destino.value,
      personas: elementos.inputs.personas.value,
      fechaSalida: elementos.inputs.fechaSalida.value,
      fechaRegreso: elementos.inputs.fechaRegreso.value,
      comentarios: elementos.comentarios.value.trim(),
      fecha: new Date().toISOString(),
    };

    // Guardar
    this.cotizaciones.push(cotizacion);
    this.guardarLocalStorage();

    console.log('Cotización guardada:', cotizacion);

    // Mostrar éxito
    this.mostrarExito();

    // Limpiar formulario
    setTimeout(() => {
      elementos.form.reset();
      elementos.charCount.textContent = '0';
    }, 500);
  }

  mostrarExito() {
    elementos.mensajeExito.style.display = 'block';

    setTimeout(() => {
      elementos.mensajeExito.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 100);

    setTimeout(() => {
      elementos.mensajeExito.style.display = 'none';
    }, 6000);
  }

  // === LOCAL STORAGE ===
  cargarLocalStorage() {
    try {
      return JSON.parse(localStorage.getItem('cotizacionesViajes')) || [];
    } catch {
      return [];
    }
  }

  guardarLocalStorage() {
    try {
      localStorage.setItem(
        'cotizacionesViajes',
        JSON.stringify(this.cotizaciones),
      );
    } catch (error) {
      console.error('Error al guardar:', error);
    }
  }

  // === MÉTODOS PÚBLICOS ===
  obtenerCotizaciones() {
    return [...this.cotizaciones];
  }

  limpiarCotizaciones() {
    this.cotizaciones = [];
    this.guardarLocalStorage();
    console.log('Cotizaciones eliminadas');
  }
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  const gestor = new GestorCotizaciones();
  window.gestor = gestor; // Para debugging

  console.log('✅ Sistema inicializado');
  console.log('📋 Ver cotizaciones: gestor.obtenerCotizaciones()');
});
