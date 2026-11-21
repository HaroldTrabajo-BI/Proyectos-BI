
import { useEffect } from "react";
import {
  HashRouter,
  Routes,
  Route,
  Link,
  NavLink,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";

/* CATEGORIAS PRINCIPALES */

const areas = [
  {
    id: "proyectos",
    titulo: "Caso de Estudio 1",
    especialidad: "Metro de Panamá: demanda, ingresos y operación (2017–2026)",
    descripcion: "Pipeline ETL sobre datos públicos, informe en Power BI y análisis de eficiencia operativa (Línea 1) y financiera del sistema.",
    enlace: "Ver proyecto",
    icono: "tren",
    visible: true,
  },
  {
    id: "proyectos2",
    titulo: "Caso de Estudio 2",
    especialidad: "Pendiente",
    descripcion: "Pendiente.",
    enlace: "Ver informes",
    icono: "documento",
    visible: false,
  },
  {
    id: "proyectos3",
    titulo: "Caso de Estudio 3",
    especialidad: "Pendiente",
    descripcion: "Pendiente.",
    enlace: "Ver dashboards",
    icono: "grafico",
    visible: false,
  },
];

const areasVisibles = areas.filter((area) => area.visible);


const trabajos = [
  {
    id: "metro-panama",
    categoria: "proyectos",
    titulo: "Pipeline ETL",
    descripcion:
            "Extracción, validación y consolidación de cinco fuentes oficiales: demanda, ingresos tarifarios, ingresos no tarifarios y kilometraje de trenes (2017–2026).",
    herramientas: ["Python", "Pandas", "Requests", "ETL"],
    objetivo:
      "Desarrollar un proceso ETL en Python que extraiga, valide y consolide cinco fuentes oficiales del Metro de Panamá (demanda de las líneas 1 y 2, ingresos tarifarios, ingresos no tarifarios y kilometraje de trenes de la Línea 1) y entregue cuatro tablas limpias y un informe de incidencias para su análisis en Power BI.",
    fuente:
      "Los datos se obtienen del portal de Datos Abiertos de Panamá, donde el Metro de Panamá publica archivos CSV de demanda, ingresos y operación. Los archivos llegan con encabezados institucionales, períodos fuera de orden y cifras en formatos distintos, por lo que cada uno requirió limpieza específica.",
    notaFuentes:
      "El kilometraje de la Línea 2 se descartó: 13 de sus 87 meses presentaban inconsistencias (meses repetidos con valores idénticos, meses completos en cero y valores hasta 80 veces superiores a la mediana de la flota).",
    carga:
      "Finalmente, se integraron los registros procesados de las líneas 1 y 2 del Metro de Panamá en un único DataFrame, que se exportó a un archivo CSV maestro para su uso en Power BI.",
    fuentes: [
      { nombre: "CSV Demanda Línea 1", url: "https://www.datosabiertos.gob.pa/dataset/fc61ee7e-517c-4ea9-9404-8acd8342734e/resource/282f3fd6-c45d-4be0-92e3-0a6574007298/download/demanda-de-usuarios-a-agosto-2026-linea-1.csv" },
      { nombre: "CSV Demanda Línea 2", url: "https://www.datosabiertos.gob.pa/dataset/fc61ee7e-517c-4ea9-9404-8acd8342734e/resource/e61f93cd-bbd8-4fa5-95e9-39ec98308590/download/demanda-de-usuarios-a-agosto-2026-linea-2.csv" },
      { nombre: "CSV Ingresos tarifarios", url: "https://www.datosabiertos.gob.pa/dataset/193f3fc5-6b26-4152-844a-dcf4d3c0ddb9/resource/9d0ca1d4-ee05-42fe-b873-d3dabd49e9f3/download/ingresos-tarifarios-mpsa-2017-2026.csv" },
      { nombre: "CSV Ingresos no tarifarios", url: "https://www.datosabiertos.gob.pa/dataset/ae59ba1a-e5c3-45d6-a131-de398016ba5e/resource/61abcf0d-79d5-4ba7-9ade-02cba0ac01c1/download/ingresos-no-tarifarios-2018-a-agosto-2026.csv" },
      { nombre: "CSV Rodadura de trenes Línea 1", url: "https://www.datosabiertos.gob.pa/dataset/5d9d20ed-cc68-434a-bf79-32999f2cb230/resource/1016d922-fe46-40af-87a4-366f2f562119/download/rodadura-de-trenes-de-2018-a-octubre-2026-linea-1.csv" },
    ],
    incidencias: [
      { estado: "corregida", hallazgo: "Año incorrecto en el período de agosto de 2021", tratamiento: "Se corrigió el año a partir de la secuencia de períodos del archivo." },
      { estado: "corregida", hallazgo: "Fila duplicada en una de las series", tratamiento: "Se eliminó el duplicado exacto." },
      { estado: "corregida", hallazgo: "Kilometraje negativo en un tren (primera ocurrencia)", tratamiento: "Un kilometraje negativo no existe físicamente; se trató como dato ausente." },
      { estado: "corregida", hallazgo: "Kilometraje negativo en un tren (segunda ocurrencia)", tratamiento: "Mismo criterio que el anterior." },
      { estado: "documentada", hallazgo: "Notas de crédito en ingresos (montos negativos)", tratamiento: "Se conservaron: son ajustes contables reales, no errores de captura." },
      { estado: "documentada", hallazgo: "Septiembre y noviembre de 2020 con los 26 trenes idénticos", tratamiento: "Uno de los dos meses parece copiado del otro, pero no se puede saber cuál. Se conservaron y se hizo una prueba de sensibilidad." },
      { estado: "documentada", hallazgo: "Agosto y noviembre de 2025 con los 26 trenes idénticos", tratamiento: "Mismo caso. Se conservaron y se registraron." },
      { estado: "documentada", hallazgo: "Falta diciembre de 2025 en el kilometraje", tratamiento: "No se inventó. En Power BI los gráficos anuales con kilómetros se limitan a 2024." },
    ],
    codigoPandas: `import pandas as pd
      # Lectura del archivo omitiendo el encabezado institucional.
      # dtype=str: todo entra como texto y se convierte después, de forma controlada.
      df = pd.read_csv(ruta, sep=';', skiprows=fila_inicio, header=None, encoding='latin-1', dtype=str)`,
    codigoExtraccion: `def obtener(archivo):
    ruta = os.path.join(CARPETA_DATOS, archivo)
    url = URLS.get(archivo)
    if url:
        try:
            respuesta = requests.get(url, headers=HEADERS, timeout=30)
            if respuesta.status_code == 200 and respuesta.content:
                with open(ruta, 'wb') as f:
                    f.write(respuesta.content)
                return ruta
            registrar('Descarga', f"{archivo}: el portal respondió {respuesta.status_code}. Se usa la copia local.")
        except requests.RequestException:
            registrar('Descarga', f"{archivo}: no se pudo conectar al portal. Se usa la copia local.")
    if not os.path.exists(ruta):
        raise FileNotFoundError(archivo)
    return ruta`,
    pasosTransformacion: [
  {
      titulo: "05.1 Corrección de períodos fuera de orden:",
      descripcion:
        "Algunos archivos traen un período con el año equivocado. En el de ingresos tarifarios aparece «ago-21» entre jul-17 y sep-17, lo que inflaba 2021 y dejaba 2017 con 11 meses. La función detecta el mes que rompe la secuencia y corrige el año.",
      puntos: [
        { termino: "previa.month % 12 + 1", texto: "Calcula el mes que debería seguir al anterior." },
        { termino: "actual.year != anio_esperado", texto: "Detecta un mes correcto con el año equivocado." },
        { termino: "registrar(...)", texto: "Deja constancia de cada corrección en el informe de validación." },
              ],
      codigo: `def corregir_periodos_fuera_de_orden(df, fuente):
      fechas = df[0].apply(periodo_a_fecha).tolist()
      for i in range(1, len(fechas)):
          previa, actual = fechas[i - 1], fechas[i]
          mes_esperado = previa.month % 12 + 1
          anio_esperado = previa.year + (1 if previa.month == 12 else 0)
          if actual.month == mes_esperado and actual.year != anio_esperado:
              registrar(fuente, f"Período '{df.iloc[i, 0]}' rompe la secuencia tras '{df.iloc[i-1, 0]}'. Se corrige a {anio_esperado}.")
              fechas[i] = pd.Timestamp(year=anio_esperado, month=mes_esperado, day=1)
      df['Fecha'] = fechas
      return df`,
  },
  {
      titulo: "05.2 Limpieza de montos y kilómetros:",
      descripcion:
        "Las fuentes traen los números como texto: montos con símbolo y comas («B/. 2,952,344.00») y kilómetros donde el punto es separador de miles («9.844» significa 9,844). Dos funciones los convierten a número. La regla de los kilómetros está pensada para esta fuente, donde las cifras mensuales son de miles.",
      puntos: [
        { termino: ".replace('B/.', '').replace(',', '')", texto: "Quita el símbolo de moneda y las comas de miles." },
        { termino: "re.match(r'^-?\\d+\\.\\d{3}$', valor)", texto: "Detecta un punto seguido de exactamente tres dígitos: aquí es separador de miles, no decimal." },
      ],
      codigo: `def limpiar_monto(texto):
      if pd.isna(texto): return 0.0
      valor = str(texto).replace('B/.', '').replace(',', '').strip()
      if valor in ('', '-'): return 0.0
      return float(valor)

      def limpiar_kilometros(texto):
          if pd.isna(texto): return None
          valor = str(texto).strip()
          if valor == '': return None
          if re.match(r'^-?\\d+\\.\\d{3}$', valor):   # '9.844' -> 9844
              valor = valor.replace('.', '')
          return float(valor.replace(',', ''))`,
  },
  {
      titulo: "05.3 Reconstrucción del total mensual de pasajeros:",
      descripcion:
        "Las columnas de demanda no son totales mensuales: son promedios diarios por tipo de día. Sumarlas directamente subestimaba la demanda unas diez veces. El total del mes se reconstruye multiplicando cada promedio por la cantidad de días de ese tipo. Se verificó contra el archivo de ingresos tarifarios: para julio de 2018 el cálculo da 7,438,980 pasajeros y el archivo reporta 7,438,968.",
      puntos: [
        { termino: "Prom_Laborable × Dias_Laborables", texto: "Promedio diario de un día laborable por los días laborables del mes." },
        { termino: "Prom_Feriado × Dias_Domingos", texto: "La columna «feriado» corresponde a domingos y feriados, por eso se multiplica por esos días." },
      ],
      codigo: `df['Pasajeros_Estimados'] = (
      df['Prom_Laborable'] * df['Dias_Laborables'] +
      df['Prom_Sabado'] * df['Dias_Sabados'] +
      df['Prom_Feriado'] * df['Dias_Domingos'])`,
    },],
    codigoGuardado: `df_maestro = pd.concat([df_l1, df_l2], ignore_index=True)
archivo_salida = os.path.join(BASE_DIR, 'demanda_metro_maestro.csv')
df_maestro.to_csv(archivo_salida, index=False, encoding='utf-8')`,
    enlacePython:"https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-datos/etl-metro-v2.py",
    enlaceCSV:"https://github.com/HaroldTrabajo-BI/Proyectos-BI/tree/main/proyecto-datos/procesado",

  },
  {
    id: "Reporte-Metro",
    categoria: "proyectos",
    descripcion:
      "Relación entre demanda, kilómetros recorridos e ingresos: pasajeros por km, ingreso por pasajero y peso del ingreso no tarifario.",
    herramientas: ["Power BI", "DAX", "Análisis"],
    problema:
      "La demanda de pasajeros por sí sola no dice si el sistema opera con eficiencia ni cuánto deja cada viaje.",
    solucion:
      "Cruzar demanda, kilómetros e ingresos para medir pasajeros por kilómetro, ingreso por pasajero y dependencia del ingreso no tarifario, validando los resultados contra las tarifas oficiales.",
    titulo: "Eficiencia operativa y financiera",
    objetivo:
      "Construir un informe interactivo en Power BI a partir de las fuentes consolidadas por el ETL, para analizar la evolución de la demanda, el aprovechamiento del servicio (pasajeros por kilómetro) y el desempeño financiero (ingreso por pasajero y peso del ingreso no tarifario), validando los resultados contra las tarifas oficiales."+ 
      "visualizar indicadores, identificar tendencias y facilitar la interpretación de resultados.",
    
    capturas: [
        {
            imagen: "VistaGeneral.png",
            titulo: "Vista general del dashboard",
            descripcion: "Indicadores generales de demanda de pasajeros."
        },
        {
            imagen: "VistaFiltroAño.png",
            titulo: "Comportamiento histórico",
            descripcion: "Evolución anual de pasajeros."
        },
        {
            imagen: "VistaFiltroMes.png",
            titulo: "Comparativa por mes",
            descripcion: "Distribución de pasajeros por mes."
        }],

pbixUrl: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/releases/download/v1.0/Demanda_Metro_Panama.pbix",

  },
  {
    id: "informe-gestion",
    categoria: "informes",
    titulo: "Informe ejecutivo de gestión",
    descripcion:
      "Presentación estructurada de indicadores, resultados y actividades.",
    herramientas: ["Excel", "Análisis", "Reportes"],
    problema:
      "La información operativa debe transformarse en reportes claros para facilitar su interpretación.",
    solucion:
      "Organizar indicadores y resultados en un documento ejecutivo con información relevante.",
  },
  {
    id: "informe-seguimiento",
    categoria: "informes",
    titulo: "Reporte de seguimiento operativo",
    descripcion:
      "Análisis de actividades, estados y oportunidades de mejora.",
    herramientas: ["Excel", "KPIs", "Reportes"],
    problema:
      "La falta de información consolidada dificulta identificar actividades pendientes.",
    solucion:
      "Crear un reporte estructurado para visualizar estados, tendencias y próximas acciones.",
  },
  {
    id: "dashboard-operativo",
    categoria: "dashboards",
    titulo: "Dashboard de indicadores operativos",
    descripcion:
      "Panel para visualizar indicadores de desempeño y evolución de resultados.",
    herramientas: ["Power BI", "KPIs", "Visualización"],
    problema:
      "Los indicadores distribuidos en distintas fuentes dificultan el análisis general.",
    solucion:
      "Diseñar visualizaciones que permitan consultar resultados e identificar tendencias.",
  },
  {
    id: "dashboard-productividad",
    categoria: "dashboards",
    titulo: "Dashboard de productividad",
    descripcion:
      "Análisis visual de actividades, cargas de trabajo y cumplimiento.",
    herramientas: ["Excel", "Power BI", "Datos"],
    problema:
      "Es necesario comparar resultados y medir la evolución de las actividades.",
    solucion:
      "Crear un panel con gráficos, filtros e indicadores de seguimiento.",
  },
];

/* ICONOS SVG */

function Icono({ tipo }) {
  const props = {
    width: 32,
    height: 32,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  if (tipo === "capas") {
    return (
      <svg {...props}>
        <path d="m12 2 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5" />
        <path d="m3 17 9 5 9-5" />
      </svg>
    );
  }

  if (tipo === "tren") {
    return (
      <svg {...props}>
        <rect width="16" height="16" x="4" y="3" rx="2" />
        <path d="M4 11h16" />
        <path d="M12 3v8" />
        <path d="m8 19-2 3" />
        <path d="m18 22-2-3" />
        <path d="M8 15h.01" />
        <path d="M16 15h.01" />
      </svg>
    );
  }

  if (tipo === "documento") {
    return (
      <svg {...props}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </svg>
    );
  }

  return (
    <svg {...props}>
      <path d="M3 21h18" />
      <rect x="5" y="12" width="3" height="7" rx=".5" />
      <rect x="11" y="7" width="3" height="12" rx=".5" />
      <rect x="17" y="3" width="3" height="16" rx=".5" />
    </svg>
  );
}

/* VOLVER AL INICIO DE LA PAGINA AL NAVEGAR */

function ReiniciarScroll() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

/* ENCABEZADO */

function Encabezado() {
  return (
    <header className="cabecera">
      <div className="contenedor cabecera-interior">

        <Link to="/" className="marca">
          <strong>Proyectos BI</strong>
          <span className="marca-separador"> - </span>
          <span>Harold Torres</span>
        </Link>

        <nav className="navegacion">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              isActive ? "activo" : ""
            }
          >
            Inicio
          </NavLink>

          {areasVisibles.map((area) => (
            <NavLink
              key={area.id}
              to={`/${area.id}`}
              className={({ isActive }) =>
                isActive ? "activo" : ""
              }
            >
              {area.titulo}
            </NavLink>
          ))}
        </nav>

        <a
          className="boton-contacto"
          href="mailto:haroldtorres.trabajo@gmail.com"
        >
          Contacto
        </a>

      </div>
    </header>
  );
}

/* PAGINA PRINCIPAL */

function Inicio() {
  return (
    <main>

      <section className="presentacion">
        <div className="foto-arquitectura" />

        <div className="contenedor presentacion-interior">
          <div className="presentacion-texto">

            <p className="eyebrow">
              INGENIERÍA · ANÁLISIS DE DATOS
            </p>

            <h1>
              Harold Torres
            </h1>

            <p className="introduccion" style={{ fontSize: "18px" }}>
              Me interesa el análisis de datos y convertir información
              dispersa en resultados que sirvan para decidir. En este
              portafolio documento proyectos con datos públicos de
              Panamá: desde la extracción y limpieza hasta los
              dashboards y las conclusiones.
            </p>

            <div className="etiquetas" style={{ marginTop: "28px" }}>
              <span>Python</span>
              <span>Pandas</span>
              <span>SQL</span>
              <span>Power BI</span>
              <span>Excel</span>
            </div>

            <Link
              className="boton-principal"
              to="/proyectos"
            >
              Explorar proyectos
              <span>→</span>
            </Link>

          </div>
        </div>
      </section>

      <section className="areas">
        <div className="contenedor cuadricula-areas">

          {areasVisibles.map((area) => (
            <article className="tarjeta" key={area.id}>

              <div className="icono-tarjeta">
                <Icono tipo={area.icono} />
              </div>

              <h2>{area.titulo}</h2>

              <p className="especialidad">
                {area.especialidad}
              </p>

              <p className="descripcion">
                {area.descripcion}
              </p>

              <Link
                className="enlace-tarjeta"
                to={`/${area.id}`}
              >
                {area.enlace}
                <span>→</span>
              </Link>

            </article>
          ))}

        </div>
      </section>

    </main>
  );
}


/* PAGINAS DE PROYECTOS, INFORMES Y DASHBOARDS */

function PaginaCategoria({ categoriaId }) {
  const area = areas.find(
    (item) => item.id === categoriaId
  );

  const lista = trabajos.filter(
    (item) => item.categoria === categoriaId
  );

  if (!area) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="pagina-interior">
      <div className="contenedor">

        <Link to="/" className="volver">
          ← Volver al inicio
        </Link>

        <p className="eyebrow">
          {area.titulo.toUpperCase()}
        </p>

        <h1 className="titulo-interior">
          {area.especialidad}
        </h1>

        <p className="descripcion-interior">
          {area.descripcion}
        </p>

        <div className="cuadricula-trabajos">

          {lista.map((trabajo) => (
            <article
              className="trabajo-card"
              key={trabajo.id}
            >

              <h2>{trabajo.titulo}</h2>

              <p>{trabajo.descripcion}</p>

              <div className="etiquetas">
                {trabajo.herramientas.map((herramienta) => (
                  <span key={herramienta}>
                    {herramienta}
                  </span>
                ))}
              </div>

              <Link
                className="enlace-trabajo"
                to={`/trabajo/${trabajo.id}`}
              >
                Ver detalles →
              </Link>

            </article>
          ))}

        </div>

      </div>
    </main>
  );
}

/* FICHA INDIVIDUAL DE UN TRABAJO */

function DetalleTrabajo() {
  const { id } = useParams();

  const trabajo = trabajos.find(
    (item) => item.id === id
  );

  if (!trabajo) {
    return <Navigate to="/" replace />;
  }

  const area = areas.find(
    (item) => item.id === trabajo.categoria
  );

  const esMetro = trabajo.id === "metro-panama";
  const esInformeGestion = trabajo.id === "Reporte-Metro";

  return (
    <main className="pagina-interior">
      <div className="contenedor">

        <Link
          className="volver"
          to={`/${trabajo.categoria}`}
        >
          ← Volver a {area.titulo}
        </Link>

        <h1 className="titulo-interior">
          {trabajo.titulo}
        </h1>

        <p className="descripcion-interior">
          {trabajo.descripcion}
        </p>

        <div className="ficha-contenido">

          <div className="ficha-principal">
            {esMetro ? (
              /* =================== VISTA 1:METRO DE PANAMÁ (ETL) =================== */
              <>
                {/* CONTENIDO EXCLUSIVO: METRO DE PANAMÁ (ETL) */}
                <section className="bloque-ficha">
                  <h2>01. Objetivo</h2>
                  <p>{trabajo.objetivo}</p>
                </section>

                <section className="bloque-ficha">
                  <h2>02. Fuente de los datos</h2>
                  <p>{trabajo.fuente}</p>
                  
                  <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {trabajo.fuentes.map((fuente) => (
                      <a
                        key={fuente.nombre}
                        href={fuente.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "#2563EB", textDecoration: "none", fontWeight: "500" }}
                      >
                        <span>📁</span> {fuente.nombre} ↗
                      </a>
                    ))}
                  </div>

                  <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>
                    {trabajo.notaFuentes}
                  </p>
                </section>

                <section className="bloque-ficha">
                  <h2>03. Justificación técnica</h2>
                  <p>Se seleccionó un stack simple y reproducible, adecuado para archivos CSV de tamaño moderado con formatos irregulares:</p>
                  
                  <div style={{ marginTop: "1rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    <div style={{ background: "#F9FAFB", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid #9ab7d3" }}>
                      <strong>Python:</strong> Lenguaje principal para la automatización del script y la gestión del flujo completo.
                    </div>

                    <div style={{ background: "#F9FAFB", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid #9ab7d3" }}>
                      <strong>Pandas:</strong> Limpieza y normalización de columnas, reconstrucción del total mensual de pasajeros y validación de las series.
                    </div>
                  </div>

                  <div style={{ 
                    background: "#0F172A", 
                    color: "#E2E8F0", 
                    padding: "1.25rem", 
                    borderRadius: "8px", 
                    marginTop: "1.5rem", 
                    fontFamily: "monospace", 
                    fontSize: "0.85rem",
                    overflowX: "auto",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"}}>

                    <div style={{ color: "#94A3B8", marginBottom: "0.5rem", fontSize: "0.75rem", borderBottom: "1px solid #334155", paddingBottom: "0.3rem" }}>
                      🐍 etl_metro_v2.py (Pandas)
                    </div>
                    <pre style={{ margin: 0, fontFamily: "inherit", whiteSpace: "pre-wrap" }}>
                      <code>{trabajo.codigoPandas}</code>
                    </pre>
                  </div>
                </section>

                <section className="bloque-ficha">
                    <h2>04. Descarga de los datos</h2>
                    <p>Se utilizó la biblioteca Requests para descargar los archivos CSV publicados en la fuente oficial. Si el portal no responde, el script usa la copia local y deja registrado el motivo, en lugar de detenerse.</p>
                    
                    <div style={{ fontSize: "0.8rem", color: "#64748B", marginTop: "0.75rem", marginBottom: "0.5rem" }}>
                      Biblioteca utilizada: Python · Requests
                    </div>

                    <div style={{ marginTop: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      <div style={{ background: "#F9FAFB", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid #9ab7d3", fontSize: "0.9rem" }}>
                        <strong>User-Agent:</strong> Establece una cabecera que identifica la solicitud HTTP con información similar a la de un navegador web.
                      </div>

                      <div style={{ background: "#F9FAFB", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid #9ab7d3", fontSize: "0.9rem" }}>
                        <strong>status_code == 200:</strong> Solo guarda el archivo si el portal responde bien y trae contenido; de lo contrario no sobrescribe nada.
                      </div>

                      <div style={{ background: "#F9FAFB", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid #9ab7d3", fontSize: "0.9rem" }}>
                        <strong>Respaldo local:</strong> Si la descarga falla, usa la copia de la carpeta datos y lo registra en el informe de validación. Si tampoco hay copia, se detiene con un error claro.
                      </div>
                    </div>

                    <div style={{ 
                      background: "#0F172A", 
                      color: "#E2E8F0", 
                      padding: "1.25rem", 
                      borderRadius: "8px",
                      marginTop: "1.5rem", 
                      fontFamily: "monospace", 
                      fontSize: "0.85rem",
                      overflowX: "auto",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"}}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem", fontSize: "0.75rem", borderBottom: "1px solid #334155", paddingBottom: "0.3rem", color: "#94A3B8" }}>
                        <span>🐍 Biblioteca Requests</span>
                      </div>
                      <pre style={{ margin: 0, fontFamily: "inherit", whiteSpace: "pre-wrap" }}>
                        <code>{trabajo.codigoExtraccion}</code>
                      </pre>
                    </div>
                </section>

                <section className="bloque-ficha">
                  <h2>05. Transformación y limpieza de datos</h2>
                  <p>Mediante Pandas se aplican tres operaciones a las fuentes:</p>

                  {trabajo.pasosTransformacion.map((paso) => (
                    <div
                      key={paso.titulo}
                      style={{ marginTop: "1.25rem", background: "#F9FAFB", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid #9ab7d3", fontSize: "0.9rem" }}
                    >
                      <h3>{paso.titulo}</h3> {paso.descripcion}

                      <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "#475569", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem", marginTop: "0.5rem" }}>
                        {paso.puntos.map((punto) => (
                          <li key={punto.termino}><strong>{punto.termino}</strong> {punto.texto}</li>
                        ))}
                      </ul>

                      <div style={{ background: "#0F172A", color: "#E2E8F0", padding: "1.25rem", borderRadius: "8px", marginTop: "0.75rem", fontFamily: "monospace", fontSize: "0.85rem", overflowX: "auto" }}>
                        <pre style={{ margin: 0, fontFamily: "inherit", whiteSpace: "pre-wrap" }}>
                          <code>{paso.codigo}</code>
                        </pre>
                      </div>
                    </div>
                  ))}
                </section>

                <section className="bloque-ficha">
                  <h3>06. Consolidación y exportación de datos</h3>
                  <p>
                    Finalmente, el script exporta cuatro tablas listas para Power BI, una por
                    cada tema (demanda, ingresos tarifarios, ingresos no tarifarios y
                    kilometraje), más el informe de validación. Se mantienen separadas porque
                    cada una tiene una granularidad distinta y en el modelo se relacionan
                    mediante una tabla de calendario.
                  </p>
                  <ul>
                    <li><strong>os.path.join(BASE_DIR, ...)</strong> Construye la ruta de salida a partir de la ubicación del script, para que los archivos se guarden siempre en el mismo lugar.</li>
                    <li><strong>to_csv()</strong> Exporta cada tabla con codificación UTF-8.</li>
                  </ul>

                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "16px" }}>
                    <a href={trabajo.enlacePython} target="_blank" rel="noopener noreferrer">
                      💻 Ver código fuente en Python ↗
                    </a>
                    <a href={trabajo.enlaceCSV} target="_blank" rel="noopener noreferrer">
                      📁 Ver carpeta de archivos consolidados ↗
                    </a>
                  </div>
                </section>
              </>
            ) : esInformeGestion ? (
              /* =================== VISTA 2:INFORME / REPORTE =================== */
              <>
                {/*1.SECCIÓN DE OBJETIVO*/}
                <section className="bloque-ficha">
                  <h2>01. Objetivo</h2>
                  <p>{trabajo.objetivo}</p>
                </section>


                {/*2. HERRAMIENTAS*/}
                <section className="bloque-ficha" style={{ marginTop: "1.5rem" }}>
                  <h2>02. Herramientas utilizadas</h2>
                  <div className="etiquetas" style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {trabajo.herramientas.map((herramienta) => (
                      <span key={herramienta} style={{ background: "#E2E8F0", padding: "0.4rem 0.8rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "500", color: "#1E293B" }}>
                        {herramienta}
                      </span>
                    ))}
                  </div>
                </section>


                {/*3.TARJETA DE VISUALIZACIÓN Y DESCARGA (Power BI / Imagen)*/}
                <section className="bloque-ficha">
                  <h2>03. Visualización del Dashboard</h2>
                  <p>Se presenta una vista previa del reporte desarrollado en Power BI, donde se muestran los principales indicadores, gráficos y visualizaciones del análisis. Asimismo, se proporciona acceso al archivo PBIX para su descarga y exploración en Power BI Desktop, permitiendo consultar los filtros, las visualizaciones y el modelo de datos asociado:</p>

                  <div style={{ 
                    background: "#0F172A", 
                    borderRadius: "16px", 
                    padding: "1.5rem", 
                    border: "1px solid #1E293B", 
                    color: "#F8FAFC", 
                    marginTop: "1rem",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)"}}>
                    <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#d7d7d7" }}>Vista general del Dashboard</h3>
                    

                    {/*IMAGEN DEL DASHBOARD Vista General*/}
                    <div style={{ marginBottom: "1.25rem", borderRadius: "8px", overflow: "hidden", border: "1px solid #334155" }}>
                      <img 
                        src={`${import.meta.env.BASE_URL}reporte-metro/VistaGeneral.png`}
                        alt="Vista previa del dashboard" 
                        style={{ width: "100%", height: "auto", display: "block" }} 
                      />
                    </div>

                    <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#d7d7d7" }}>Vista filtro por año</h3>
                    {/*IMAGEN DEL DASHBOARD Vista Filtro por año*/}
                    <div style={{ marginBottom: "1.25rem", borderRadius: "8px", overflow: "hidden", border: "1px solid #334155" }}>
                      <img 
                        src={`${import.meta.env.BASE_URL}reporte-metro/VistaFiltroAnio.png`}
                        alt="Vista previa del dashboard" 
                        style={{ width: "100%", height: "auto", display: "block" }} 
                      />
                    </div>

                    <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#d7d7d7" }}>Vista filtro por mes</h3>
                    {/*IMAGEN DEL DASHBOARD Vista Filtro por mes*/}
                    <div style={{ marginBottom: "1.25rem", borderRadius: "8px", overflow: "hidden", border: "1px solid #334155" }}>
                      <img 
                        src={`${import.meta.env.BASE_URL}reporte-metro/VistaFiltroMes.png`}
                        alt="Vista previa del dashboard" 
                        style={{ width: "100%", height: "auto", display: "block" }} 
                      />
                    </div>

                    {/*ENLACE A GITHUB*/}
                    <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                      <a 
                        href={trabajo.pbixUrl}
                        target="_blank" 
                        rel="noopener noreferrer" 
                        style={{ background: "#2563EB", color: "#fff", padding: "0.6rem 1.2rem", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
                      >
                        Descargar archivo .pbix 📁
                      </a>
                    </div>
                  </div>
                </section>

                <section className="bloque-hallazgos">

                    <div className="separador-analisis">
                        <span>ANÁLISIS DE DATOS</span>
                    </div>

                    <h2>Lectura de resultados</h2>

                    <p className="intro-hallazgos">
                        Principales hallazgos identificados a partir
                        del análisis histórico de la demanda de pasajeros.
                    </p>

                    <div className="grid-hallazgos">
                        {/* Primera tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                DEMANDA ACUMULADA
                            </span>

                            <h3>
                                ¿Cuántos pasajeros se registraron
                                durante el período analizado?
                            </h3>

                            <strong className="valor-hallazgo">
                                977 millones de pasajeros
                            </strong>

                            <p>
                                Pasajeros registrados entre 2018 y 2026. La Línea 2 inició operaciones en 2019, por lo que sus datos comienzan ese año.
                            </p>
                        </article>
                        {/* Segunda tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                COMPARACIÓN POR LÍNEA
                            </span>

                            <h3>
                                ¿Cuál de las dos líneas concentra mayor demanda?
                            </h3>

                            <strong className="valor-hallazgo">
                                Línea 1
                            </strong>

                            <p>
                                La Línea 1 concentra el 67.2% de la demanda acumulada, con 45,467,189 pasajeros registrados entre 2019 y agosto de 2026, 
                                superando a la Línea 2, que representa el 36.7%. Esta diferencia evidencia una mayor utilización de la Línea 1 durante los 
                                años analizados, manteniendo una demanda superior en cada uno de los períodos comparables.
                            </p>
                        </article>
                        {/* Tercera tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                MAYOR DEMANDA ANUAL
                            </span>

                            <h3>
                                ¿En qué año se registró la mayor demanda?
                            </h3>

                            <strong className="valor-hallazgo">
                                2024
                            </strong>

                            <p>
                                11,456,119 pasajeros, el año con mayor demanda del periodo analizado. 
                                Sumó 8,194,366 usuarios en la Línea 1 y 3,261,753 en la Línea 2. Esto 
                                podría estar relacionado, en parte, con la Jornada Mundial de la Juventud (JMJ), 
                                celebrada en Panamá durante enero.
                            </p>
                                
                        </article>
                        {/* Cuarta tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                CAÍDA 2020 VS 2019
                            </span>

                            <h3>
                                ¿Hubo períodos de disminución o recuperación?
                            </h3>

                            <strong className="valor-hallazgo">
                                -53.9%
                            </strong>

                            <p>
                                La demanda de pasajeros experimentó una fuerte reducción en 2020, coincidiendo con el período de la pandemia de COVID-19. 
                                A partir de 2021 se observa una recuperación progresiva, alcanzando en 2024 un volumen cercano al registrado antes de la pandemia. 
                                En 2025 se presentó una ligera disminución del 1.75%.
                            </p>
                        </article>
                        {/* Quinta tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                COMPORTAMIENTO MENSUAL
                            </span>

                            <h3>
                                ¿Se observa un comportamiento particular durante determinados meses?
                            </h3>

                            <strong className="valor-hallazgo">
                                Diciembre, Enero y Febrero
                            </strong>

                            <p>
                                El análisis histórico muestra que diciembre registra los mayores niveles de demanda, manteniendo este comportamiento durante todos los 
                                años completos entre 2021 y 2025. Esto podría estar relacionado con las fiestas de fin de año, las compras y otras actividades propias de 
                                la temporada. Por otro lado, enero y febrero presentan una menor cantidad de pasajeros, posiblemente debido a las vacaciones escolares y 
                                universitarias, que reducen los desplazamientos habituales. Estos resultados permiten identificar variaciones en el uso del Metro a lo largo 
                                del año y reconocer los períodos de mayor demanda. Para la operación, esto implica que el refuerzo de frecuencia y personal debería concentrarse
                                 en diciembre, mientras enero y febrero permiten programar mantenimiento con menor 
                                 impacto en los usuarios.
                            </p>
                        </article>
                        {/* Sexta tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                TIPO DE JORNADA
                            </span>

                            <h3>
                                ¿Qué diferencias existen entre sábados y feriados?
                            </h3>

                            <strong className="valor-hallazgo">
                                Sábados tienen mayor demanda que feriados
                            </strong>

                            <p>
                                Los registros históricos muestran que los sábados concentran un mayor volumen acumulado de pasajeros. Entre 2018 y agosto de 2026 se contabilizaron 
                                27,894,580 pasajeros los sábados, frente a 13,600,594 durante los días feriados, lo que representa una diferencia de aproximadamente 14.3 millones de 
                                pasajeros. Este comportamiento podría estar relacionado con que los sábados se mantienen actividades laborales, comerciales y educativas, mientras que 
                                los feriados suelen destinarse al descanso, paseos y actividades recreativas. También influye la mayor cantidad de sábados en el calendario en comparación 
                                con los días feriados.
                            </p>
                        </article>
                        {/* Séptima tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                IMPACTO DE LA LÍNEA 2
                            </span>

                            <h3>
                                ¿La apertura de la Línea 2 influyó en el aumento de pasajeros de la Línea 1?
                            </h3>

                            <strong className="valor-hallazgo">
                                Definitivamente sí
                            </strong>

                            <p>
                                Durante 2019, la Línea 1 registró un incremento del 15.78% en su demanda respecto a 2018. Al comparar los mismos meses, se observa que el crecimiento 
                                fue mayor después de la apertura de la Línea 2, pasando de un 5.7% antes de su inauguración a un 19.2% durante los meses posteriores.
                            </p>
                        </article>
                        {/* Octava tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                COMBUSTIBLE Y DEMANDA
                            </span>

                            <h3>
                                ¿Qué relación existe entre las variaciones del precio de los combustibles y la demanda del Metro?
                            </h3>

                            <strong className="valor-hallazgo">
                                Sin relación consistente
                            </strong>

                            <p>
                                El análisis de los precios de la gasolina de 91 y 95 octanos, así como del diésel, permite identificar diferentes comportamientos en comparación 
                                con la demanda de pasajeros del Metro de Panamá. Durante 2020, la disminución de los combustibles coincidió con una fuerte caída en la cantidad de 
                                pasajeros, en un período marcado por la pandemia. Posteriormente, entre 2021 y 2022, el aumento de los precios coincidió con la recuperación de la 
                                demanda. Sin embargo, durante 2023 y 2024 los combustibles registraron reducciones, mientras que la cantidad de pasajeros continuó creciendo. 
                                En 2026 también se observaron incrementos importantes en los precios, aunque la demanda presentó variaciones a lo largo de los meses. En conjunto, 
                                el precio del combustible no funciona como predictor confiable de la demanda del Metro: los períodos en que ambos coincidieron se explican mejor 
                                por la pandemia y la recuperación posterior que por el precio en sí.
                            </p>
                        </article>


                    </div>

                </section>


              </>
            ) : (

              <>
                {/* CONTENIDO GENÉRICO PARA LOS DEMÁS TRABAJOS E INFORMES */}
                {trabajo.problema && (
                  <section className="bloque-ficha" style={{ marginBottom: "1.5rem" }}>
                    <h2>Problema identificado</h2>
                    <p>{trabajo.problema}</p>
                  </section>
                )}

                {trabajo.solucion && (
                  <section className="bloque-ficha" style={{ marginBottom: "1.5rem" }}>
                    <h2>Solución implementada</h2>
                    <p>{trabajo.solucion}</p>
                  </section>
                )}

                <section className="bloque-ficha">
                  <h2>Herramientas y tecnologías</h2>
                  <div className="etiquetas" style={{ marginTop: "0.75rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    {trabajo.herramientas.map((herramienta) => (
                      <span key={herramienta} style={{ background: "#E2E8F0", padding: "0.4rem 0.8rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "500", color: "#1E293B" }}>
                        {herramienta}
                      </span>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>

          {/* LA BARRA LATERAL DEL ETL SOLO APARECE EN EL METRO DE PANAMÁ */}
          {esMetro && (
            <aside>
              <div style={{ 
                background: "#0F172A", 
                border: "1px solid #1E293B", 
                borderRadius: "16px", 
                padding: "1.5rem", 
                color: "#F8FAFC",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                fontSize: "0.85rem"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem", borderBottom: "1px solid #1E293B", paddingBottom: "1rem" }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "8px", overflow: "hidden", border: "1px solid #38BDF8", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(56, 189, 248, 0.1)" }}>
                    <img src="tren.png" alt="Icono Tren" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#F8FAFC" }}>Flujo del proceso ETL</h3>
                    <p style={{ margin: 0, fontSize: "0.75rem", color: "#94A3B8" }}>Demanda, ingresos y operación · Metro de Panamá</p>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "center" }}>
                  
                  <div style={{ width: "100%", background: "#1E293B", border: "1px solid #0891B2", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(6, 182, 212, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(6, 182, 212, 0.2)", color: "#22D3EE", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      FUENTES DE DATOS
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed #06B6D4", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(6, 182, 212, 0.05)", color: "#22D3EE", flexShrink: 0 }}>
                        <img src="fuente.png" alt="Icono Fuente" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>5 archivos CSV oficiales</div>
                        <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Demanda, ingresos y kilometraje</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "#38BDF8", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #38BDF8", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "#1E293B", border: "1px solid #2563EB", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(59, 130, 246, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(59, 130, 246, 0.2)", color: "#60A5FA", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      EXTRACCIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed #3B82F6", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(59, 130, 246, 0.05)", color: "#60A5FA", flexShrink: 0 }}>
                        <img src="codigo.png" alt="Icono Extracción" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>Python + Requests</div>
                        <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Descarga con respaldo local</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "#34D399", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #34D399", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "#1E293B", border: "1px solid #059669", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(16, 185, 129, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(16, 185, 129, 0.2)", color: "#34D399", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      TRANSFORMACIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed #10B981", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(16, 185, 129, 0.05)", color: "#34D399", flexShrink: 0 }}>
                        <img src="transformacion.png" alt="Icono Transformación" style={{ width: "90%", height: "90%", objectFit: "cover" }} />
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#CBD5E1" }}>
                        Pandas: normaliza montos, corrige períodos y reconstruye el total mensual de pasajeros
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "#FBBF24", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #FBBF24", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "#1E293B", border: "1px solid #D97706", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(245, 158, 11, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(245, 158, 11, 0.2)", color: "#FBBF24", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      VALIDACIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed #F59E0B", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(245, 158, 11, 0.05)", color: "#FBBF24", flexShrink: 0 }}>
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" />
                          <path d="m8 12 3 3 5-6" />
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>Controles de calidad</div>
                        <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Duplicados, períodos y valores atípicos</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "#C084FC", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #C084FC", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "#1E293B", border: "1px solid #9333EA", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(168, 85, 247, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(168, 85, 247, 0.2)", color: "#C084FC", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      CONSOLIDACIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed #A855F7", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(168, 85, 247, 0.05)", color: "#C084FC", flexShrink: 0 }}>
                        <img src="datosFinal.png" alt="Icono Consolidación" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>Tablas listas para Power BI</div>
                        <div style={{ fontSize: "0.75rem", color: "#A855F7" }}>4 CSV + informe_validacion.csv</div>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </aside>
          )}

        </div>
      </div>
    </main>
  );
}

/* PIE DE PAGINA */

function PiePagina() {
  return (
    <footer className="pie">
      <div className="contenedor pie-interior">

        <div>
          <strong>Proyectos BI - Harold Torres</strong>
        </div>

        <a href="mailto:haroldtorres.trabajo@gmail.com">
          Escríbeme →
        </a>

      </div>
    </footer>
  );
}


/* PAGINA EN CONSTRUCCION */
function EnConstruccion({ titulo }) {
  return (
    <main className="pagina-interior">
      <div className="contenedor" style={{ textAlign: "center", padding: "4rem 1rem" }}>
        {/* Usar <Link> de react-router-dom en lugar de <a href="/"> */}
        <Link to="/" className="volver" style={{ display: "inline-block", marginBottom: "2rem" }}>
          ← Volver al inicio
        </Link>
        <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🚧</div>
        <h1 className="titulo-interior">{titulo}</h1>
        <p className="descripcion-interior" style={{ maxWidth: "500px", margin: "0 auto" }}>
          Este caso de estudio se encuentra actualmente en desarrollo y estructuración para su presentación.
        </p>
      </div>
    </main>
  );
}

/* RUTAS PRINCIPALES */

function App() {
  return (
    <HashRouter>
      <ReiniciarScroll />

      <Encabezado />

      <Routes>
        <Route path="/" element={<Inicio />} />

        <Route
          path="/proyectos"
          element={
            <PaginaCategoria categoriaId="proyectos" />
          }
        />

        <Route
          path="/trabajo/:id"
          element={<DetalleTrabajo />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>

      <PiePagina />
    </HashRouter>
  );
}

export default App;
