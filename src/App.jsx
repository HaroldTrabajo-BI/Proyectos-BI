
import { Fragment, useEffect } from "react";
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
    especialidad: "Electricidad en Panamá: generación y facturación (2019–2026)",
    descripcion: "ETL en Python sobre datos de generación por planta y facturación por distribuidora, carga en SQLite y análisis con consultas SQL.",
    enlace: "Ver proyecto",
    icono: "rayo",
    visible: true,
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
      "Construir un informe interactivo en Power BI a partir de las fuentes consolidadas por el ETL, para analizar la evolución de la demanda, el aprovechamiento del servicio (pasajeros por kilómetro) y el desempeño financiero (ingreso por pasajero y peso del ingreso no tarifario), validando los resultados contra las tarifas oficiales.",
    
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
    id: "energia-etl",
    categoria: "proyectos2",
    titulo: "ETL en Python",
    descripcion:
      "Limpieza y consolidación de los archivos anuales de generación y facturación, con unificación de nombres y unidades, y carga en una base SQLite de tres tablas.",
    herramientas: ["Python", "Pandas", "SQLite", "ETL"],
    objetivo:
      "Desarrollar un proceso ETL en Python que consolide los archivos anuales de generación por planta y de facturación por distribuidora, corrija sus diferencias de formato y entregue una base de datos SQLite lista para consultar con SQL.",
    fuente:
      "Archivos CSV de generación por planta (2019–2021 y 2023–2026) y de facturación por distribuidora (2019–2026) publicados por la Autoridad Nacional de los Servicios Públicos (ASEP) en el portal de Datos Abiertos de Panamá. Abajo está la copia de cada archivo usada en este proyecto. El catálogo de plantas es de elaboración propia: clasifica cada planta por tipo de fuente y si es renovable, para poder analizarlo con SQL.",
    notaFuentes:
      "No se incluye la generación de 2022: el archivo disponible para ese año repetía los datos de otro, así que se excluyó en lugar de usar cifras duplicadas.",
    fuentes: [
      { nombre: "CSV Generación 2019", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2019.csv" },
      { nombre: "CSV Generación 2020", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2020.csv" },
      { nombre: "CSV Generación 2021", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2021.csv" },
      { nombre: "CSV Generación 2023", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2023.csv" },
      { nombre: "CSV Generación 2024", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2024.csv" },
      { nombre: "CSV Generación 2025", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2025.csv" },
      { nombre: "CSV Generación 2026", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/generacion-2026.csv" },
      { nombre: "CSV Facturación 2019", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2019.csv" },
      { nombre: "CSV Facturación 2020", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2020.csv" },
      { nombre: "CSV Facturación 2021", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2021.csv" },
      { nombre: "CSV Facturación 2022", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2022.csv" },
      { nombre: "CSV Facturación 2023", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2023.csv" },
      { nombre: "CSV Facturación 2024", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2024.csv" },
      { nombre: "CSV Facturación 2025", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2025.csv" },
      { nombre: "CSV Facturación 2026", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/factu-2026.csv" },
      { nombre: "CSV Catálogo de plantas (elaboración propia)", url: "https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/datos/plantas.csv" },
    ],
    codigoPandas: `import pandas as pd

# dtype=str: todo entra como texto y se convierte después, de forma controlada.
# sep=None detecta el separador de cada archivo.
def leer_csv(ruta, codificacion="utf-8-sig", encabezado="infer"):
    try:
        return pd.read_csv(ruta, dtype=str, sep=None, engine="python",
                           encoding=codificacion, header=encabezado)
    except UnicodeDecodeError:
        return pd.read_csv(ruta, dtype=str, sep=None, engine="python",
                           encoding="latin-1", header=encabezado)`,
    pasosTransformacion: [
      {
        titulo: "04.1 Unificación de nombres:",
        descripcion:
          "Una misma empresa o planta aparece escrita de varias formas según el año («BLM», «B L M», «B Las Minas»). Dos diccionarios de equivalencias las llevan a un solo nombre.",
        codigo: `generacion["Empresa"] = generacion["Empresa"].replace(empresas)
generacion["Planta"] = generacion["Planta"].replace(plantas)`,
      },
      {
        titulo: "04.2 De meses en columnas a una fila por mes:",
        descripcion:
          "Los archivos de generación traen un mes por columna. Para consultarlos con SQL se pasan a una fila por planta, año y mes.",
        codigo: `generacion = generacion.melt(
    id_vars=["Empresa", "Planta", "Anio"],
    value_vars=meses,
    var_name="Mes",
    value_name="Energia_MWh",
)`,
      },
      {
        titulo: "04.3 Unidades de energía:",
        descripcion:
          "ENSA reporta en MWh los años 2019, 2020, 2024 y 2025, y el resto de los datos está en kWh. Las filas en MWh se detectan porque su precio por unidad supera B/. 1, y se convierten a kWh.",
        codigo: `precio = facturacion["Facturado"] / facturacion["Energia_kWh"]
en_mwh = precio > 1
facturacion.loc[en_mwh, "Energia_kWh"] = facturacion.loc[en_mwh, "Energia_kWh"] * 1000`,
      },
    ],
    incidencias: [
      { estado: "Corregida", hallazgo: "Filas de totales mezcladas con los datos", tratamiento: "Se eliminaron para no contar la energía dos veces." },
      { estado: "Corregida", hallazgo: "Nombres de empresas y plantas escritos de distintas formas", tratamiento: "Se unificaron con diccionarios de equivalencias." },
      { estado: "Corregida", hallazgo: "ENSA en MWh en 2019, 2020, 2024 y 2025", tratamiento: "Se convirtió a kWh (48 filas)." },
      { estado: "Documentada", hallazgo: "EDEMET, octubre de 2021: 828 millones de kWh, cerca del triple de los meses vecinos", tratamiento: "Se conserva. Lo facturado ese mes es normal, así que el error parece estar en la energía." },
      { estado: "Documentada", hallazgo: "Valores negativos de generación (Pacora en marzo de 2019 y 2020, IDB en marzo de 2020)", tratamiento: "Se conservan: pueden ser consumo propio de la planta." },
      { estado: "Documentada", hallazgo: "Meses que parecen copiados del anterior (marzo y octubre de 2019, marzo y junio de 2020, marzo de 2021)", tratamiento: "Se conservan: no hay forma de reconstruir el dato real." },
      { estado: "Documentada", hallazgo: "Falta la generación de 2022", tratamiento: "No se inventó ni se rellenó." },
    ],
    codigoGuardado: `conexion = sqlite3.connect(ruta_bd)
generacion.to_sql("generacion", conexion, if_exists="replace", index=False)
plantas.to_sql("plantas", conexion, if_exists="replace", index=False)
facturacion.to_sql("facturacion", conexion, if_exists="replace", index=False)`,
    tablas: [
      { nombre: "generacion", detalle: "1,796 filas: energía mensual por planta (MWh)." },
      { nombre: "plantas", detalle: "28 filas: tipo de fuente y si es renovable." },
      { nombre: "facturacion", detalle: "276 filas: clientes, energía (kWh) y facturación por distribuidora." },
    ],
  },
  {
    id: "energia-sql",
    categoria: "proyectos2",
    titulo: "Consultas en SQL",
    descripcion:
      "Preguntas sobre la matriz de generación y el consumo eléctrico, respondidas con consultas sobre la base construida en el ETL.",
    herramientas: ["SQL", "SQLite", "Análisis"],
    objetivo:
      "Responder con SQL preguntas sobre la generación y el consumo de electricidad en Panamá, usando las tres tablas de la base construida en el ETL.",
    consultas: [
      {
        titulo: "03. Porcentaje renovable por año",
        descripcion:
          "Separa la energía de cada año en renovable, térmica y sin clasificar con SUM y CASE WHEN. Después se calculan dos porcentajes con Pandas.",
        codigo: `SELECT g.Anio,
       ROUND(SUM(CASE WHEN p.Renovable = 'Sí' THEN g.Energia_MWh ELSE 0 END), 0) AS Renovable_MWh,
       ROUND(SUM(CASE WHEN p.Renovable = 'No' THEN g.Energia_MWh ELSE 0 END), 0) AS Termica_MWh,
       ROUND(SUM(CASE WHEN p.Renovable = 'Sin clasificar' THEN g.Energia_MWh ELSE 0 END), 0) AS Sin_clasificar_MWh,
       ROUND(SUM(g.Energia_MWh), 0) AS Total_MWh
FROM generacion AS g
JOIN plantas AS p ON p.Planta = g.Planta
GROUP BY g.Anio
ORDER BY g.Anio;`,
        unidad: "Energía en GWh (la consulta la devuelve en MWh).",
        columnas: ["Año", "Renovable", "Térmica", "Sin clasificar", "Total", "% del total", "% de lo clasificado"],
        filas: [
          ["2019", "5,123", "3,860", "482", "9,465", "54.1%", "57.0%"],
          ["2020", "6,808", "2,554", "1,787", "11,149", "61.1%", "72.7%"],
          ["2021", "7,102", "1,900", "2,041", "11,042", "64.3%", "78.9%"],
          ["2023", "5,277", "3,976", "2,646", "11,900", "44.3%", "57.0%"],
          ["2024", "6,894", "3,203", "2,832", "12,929", "53.3%", "68.3%"],
          ["2025", "6,775", "3,370", "2,996", "13,140", "51.6%", "66.8%"],
          ["2026 (8 meses)", "3,956", "3,328", "2,062", "9,347", "42.3%", "54.3%"],
        ],
        lecturas: [
          "El «% del total» es el mínimo seguro, porque no cuenta como renovable nada de lo que está sin clasificar.",
          "El «% de lo clasificado» deja fuera lo sin clasificar. Es una estimación: supone que «Otros» tiene la misma mezcla que el resto, y eso no se puede comprobar.",
          "La participación renovable más alta se ve en 2021. En 2023 baja, cuando la generación térmica sube a más del doble.",
          "De 2026 solo se tienen ocho meses, por eso no se compara directamente con los años completos.",
        ],
      },
      {
        titulo: "04. Generación anual por tipo de fuente",
        descripcion:
          "Une la tabla de generación con el catálogo de plantas mediante un JOIN y suma la energía de cada año por tipo de fuente.",
        codigo: `SELECT g.Anio,
       p.Tipo_Fuente,
       ROUND(SUM(g.Energia_MWh), 0) AS Generacion_MWh
FROM generacion AS g
JOIN plantas AS p ON p.Planta = g.Planta
GROUP BY g.Anio, p.Tipo_Fuente
ORDER BY g.Anio, Generacion_MWh DESC;`,
        unidad: "Resultado en GWh (la consulta lo devuelve en MWh).",
        columnas: ["Año", "Hidroeléctrica", "Térmica", "Eólica", "Solar", "Sin clasificar", "Total"],
        filas: [
          ["2019", "4,403", "3,860", "719", "–", "482", "9,465"],
          ["2020", "6,061", "2,554", "748", "–", "1,787", "11,149"],
          ["2021", "6,943", "1,900", "–", "159", "2,041", "11,042"],
          ["2023", "5,057", "3,976", "–", "221", "2,646", "11,900"],
          ["2024", "6,684", "3,203", "–", "210", "2,832", "12,929"],
          ["2025", "6,601", "3,370", "–", "174", "2,996", "13,140"],
          ["2026 (8 meses)", "3,811", "3,328", "–", "145", "2,062", "9,347"],
        ],
        lecturas: [
          "En todos los años que se revisaron, la mayor parte de la energía viene de las hidroeléctricas.",
          "Los archivos traen una fila llamada «Otros» que junta varias plantas. Como no se sabe qué tipo de fuente usa cada una, se dejó como «Sin clasificar». Desde 2020 es entre el 16% y el 23% del total.",
          "La energía eólica solo aparece en 2019 y 2020. Eso no quiere decir que se haya dejado de producir, desde 2021 ya no aparece en los archivos y no se sabe si quedó dentro de «Otros».",
          "De 2026 solo se tienen ocho meses, por eso no se compara su total con el de los otros años.",
        ],
      },
      {
        titulo: "05. Plantas que más generan",
        descripcion:
          "Ordena las plantas por su promedio anual de generación entre 2019 y 2025. Se usa el promedio porque no todas tienen los mismos años de datos, y se excluye «Otros» porque agrupa varias plantas.",
        codigo: `SELECT g.Planta,
       p.Tipo_Fuente,
       COUNT(DISTINCT g.Anio) AS Anios_con_datos,
       ROUND(SUM(g.Energia_MWh) / 1000, 0) AS Total_GWh,
       ROUND(SUM(g.Energia_MWh) / 1000 / COUNT(DISTINCT g.Anio), 0) AS Promedio_anual_GWh
FROM generacion AS g
JOIN plantas AS p ON p.Planta = g.Planta
WHERE g.Anio <= 2025
  AND g.Planta <> 'Otros'
GROUP BY g.Planta, p.Tipo_Fuente
ORDER BY Promedio_anual_GWh DESC
LIMIT 10;`,
        unidad: "Las 10 primeras plantas, en GWh.",
        columnas: ["Planta", "Fuente", "Años con datos", "Total", "Promedio anual"],
        filas: [
          ["Gas Natural del Atlántico", "Térmica", "6", "10,696", "1,783"],
          ["Fortuna", "Hidroeléctrica", "6", "9,137", "1,523"],
          ["Gatun", "Térmica", "2", "2,298", "1,149"],
          ["Chan", "Hidroeléctrica", "6", "4,758", "793"],
          ["UEP", "Eólica", "2", "1,467", "733"],
          ["Bayano", "Hidroeléctrica", "6", "3,522", "587"],
          ["Ideal", "Hidroeléctrica", "6", "3,235", "539"],
          ["Estí", "Hidroeléctrica", "6", "3,034", "506"],
          ["Monte Lirio", "Hidroeléctrica", "6", "2,442", "407"],
          ["Alternegy", "Hidroeléctrica", "6", "2,006", "334"],
        ],
        lecturas: [
          "Gas Natural del Atlántico y Fortuna tienen los promedios anuales más altos.",
          "El promedio de Gatun se queda corto: en 2024 solo generó en 5 meses. En 2025 produjo 2,179 GWh.",
          "UEP solo tiene datos de 2019 y 2020, así que su puesto no refleja la situación actual.",
          "«Ideal» es también el nombre de la empresa, por lo que esa fila podría agrupar varias plantas.",
        ],
      },
      {
        titulo: "06. Clientes y consumo por distribuidora",
        descripcion:
          "Resume por año los clientes y la energía de cada distribuidora. La energía de los meses se suma, pero los clientes se promedian: sumarlos contaría doce veces a las mismas personas.",
        codigo: `SELECT Empresa,
       Anio,
       COUNT(*) AS Meses,
       ROUND(AVG(Clientes), 0) AS Clientes_promedio,
       ROUND(SUM(Energia_kWh) / 1000000, 1) AS Energia_GWh,
       ROUND(SUM(Energia_kWh) / SUM(Clientes), 0) AS Consumo_kWh_cliente_mes
FROM facturacion
GROUP BY Empresa, Anio
ORDER BY Empresa, Anio;`,
        unidad: "Energía en GWh y consumo en kWh por cliente al mes.",
        columnas: ["Distribuidora", "Año", "Clientes promedio", "Energía", "Consumo por cliente"],
        filas: [
          ["EDECHI", "2019", "159,179", "775.7", "406"],
          ["EDECHI", "2020", "164,301", "837.7", "425"],
          ["EDECHI", "2021", "168,397", "811.0", "401"],
          ["EDECHI", "2022", "173,289", "851.7", "410"],
          ["EDECHI", "2023", "177,518", "911.9", "428"],
          ["EDECHI", "2024", "182,084", "975.0", "446"],
          ["EDECHI", "2025", "185,576", "972.0", "436"],
          ["EDECHI", "2026 (8 meses)", "188,230", "700.0", "465"],
          ["EDEMET", "2019", "508,083", "3,308.5", "543"],
          ["EDEMET", "2020", "524,332", "3,869.2", "615"],
          ["EDEMET", "2021", "538,561", "3,897.6*", "603*"],
          ["EDEMET", "2022", "556,158", "3,477.2", "521"],
          ["EDEMET", "2023", "571,309", "3,739.2", "545"],
          ["EDEMET", "2024", "584,504", "3,895.8", "555"],
          ["EDEMET", "2025", "593,235", "3,903.0", "548"],
          ["EDEMET", "2026 (8 meses)", "600,813", "2,771.8", "577"],
          ["ENSA", "2019", "462,322", "2,831.4", "510"],
          ["ENSA", "2020", "471,602", "3,209.8", "567"],
          ["ENSA", "2021", "486,208", "2,942.1", "504"],
          ["ENSA", "2022", "502,817", "3,026.9", "502"],
          ["ENSA", "2023", "520,526", "3,223.4", "516"],
          ["ENSA", "2024", "531,824", "3,367.8", "528"],
          ["ENSA", "2025", "534,991", "3,324.5", "518"],
          ["ENSA", "2026 (8 meses)", "544,389", "2,372.5", "545"],
        ],
        lecturas: [
          "Entre 2019 y 2025 las tres distribuidoras crecen en clientes: alrededor de 17% en EDEMET y EDECHI, y 16% en ENSA.",
          "El consumo por cliente de 2025 es parecido al de 2019 en EDEMET y ENSA, y sube más en EDECHI.",
          "En 2020 el consumo por cliente sube en las tres distribuidoras.",
          "* EDEMET 2021 está inflado por el dato de octubre (828 millones de kWh), que parece un error. Sin ese mes, el consumo sería de unos 519 kWh por cliente.",
          "De 2026 solo se tienen ocho meses, por eso su energía total no se compara con la de los otros años.",
        ],
      },
      {
        titulo: "07. Precio promedio por kWh",
        descripcion:
          "Divide lo facturado en el año entre la energía del año. Así cada mes pesa según su consumo (promedio ponderado), en lugar de promediar los doce precios mensuales.",
        codigo: `SELECT Empresa,
       Anio,
       ROUND(SUM(Facturado) / 1000000, 1) AS Facturado_millones,
       ROUND(SUM(Energia_kWh) / 1000000, 1) AS Energia_GWh,
       ROUND(SUM(Facturado) / SUM(Energia_kWh), 3) AS Precio_kWh
FROM facturacion
GROUP BY Empresa, Anio
ORDER BY Empresa, Anio;`,
        unidad: "Facturado en millones de balboas, energía en GWh y precio en balboas por kWh.",
        columnas: ["Distribuidora", "Año", "Facturado", "Energía", "Precio por kWh"],
        filas: [
          ["EDECHI", "2019", "152.5", "775.7", "0.197"],
          ["EDECHI", "2020", "172.9", "837.7", "0.206"],
          ["EDECHI", "2021", "142.3", "811.0", "0.175"],
          ["EDECHI", "2022", "157.8", "851.7", "0.185"],
          ["EDECHI", "2023", "173.7", "911.9", "0.190"],
          ["EDECHI", "2024", "206.2", "975.0", "0.212"],
          ["EDECHI", "2025", "188.3", "972.0", "0.194"],
          ["EDECHI", "2026 (8 meses)", "136.5", "700.0", "0.195"],
          ["EDEMET", "2019", "629.2", "3,308.5", "0.190"],
          ["EDEMET", "2020", "751.2", "3,869.2", "0.194"],
          ["EDEMET", "2021", "639.7", "3,897.6*", "0.164*"],
          ["EDEMET", "2022", "700.3", "3,477.2", "0.201"],
          ["EDEMET", "2023", "738.8", "3,739.2", "0.198"],
          ["EDEMET", "2024", "765.8", "3,895.8", "0.197"],
          ["EDEMET", "2025", "800.3", "3,903.0", "0.205"],
          ["EDEMET", "2026 (8 meses)", "583.1", "2,771.8", "0.210"],
          ["ENSA", "2019", "509.5", "2,831.4", "0.180"],
          ["ENSA", "2020", "666.7", "3,209.8", "0.208"],
          ["ENSA", "2021", "466.3", "2,942.1", "0.158"],
          ["ENSA", "2022", "596.5", "3,026.9", "0.197"],
          ["ENSA", "2023", "627.1", "3,223.4", "0.195"],
          ["ENSA", "2024", "718.9", "3,367.8", "0.213"],
          ["ENSA", "2025", "738.2", "3,324.5", "0.222"],
          ["ENSA", "2026 (8 meses)", "475.9", "2,372.5", "0.201"],
        ],
        lecturas: [
          "En 2020 el precio promedio sube respecto a 2019 en las tres distribuidoras, sobre todo en ENSA.",
          "En 2021 baja con fuerza en ENSA y EDECHI. Con estos datos no se puede saber la causa.",
          "* EDEMET 2021 está afectado por el dato de octubre. Sin ese mes, el precio sería de B/. 0.191, casi igual al de 2019.",
          "Es el promedio de lo facturado, no la tarifa oficial.",
        ],
      },
    ],
    preguntas: [
      "¿Qué parte de la generación es renovable cada año?",
      "¿Cuánto aporta cada tipo de fuente?",
      "¿Cuáles son las plantas que más generan?",
      "¿Cómo evolucionan los clientes y el consumo por distribuidora?",
      "¿Cuál es el precio promedio por kWh de cada distribuidora?",
    ],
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

  if (tipo === "rayo") {
    return (
      <svg {...props}>
        <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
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

/* VISTAS DEL CASO DE ESTUDIO 2 */

const estiloNota = { marginTop: "1rem", background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)", fontSize: "0.9rem" };

function BloqueCodigo({ codigo }) {
  return (
    <div style={{ background: "var(--marino-oscuro)", color: "#E2E8F0", padding: "1.25rem", borderRadius: "8px", marginTop: "0.75rem", fontFamily: "monospace", fontSize: "0.85rem", overflowX: "auto" }}>
      <pre style={{ margin: 0, fontFamily: "inherit", whiteSpace: "pre-wrap" }}>
        <code>{codigo}</code>
      </pre>
    </div>
  );
}

function VistaEnergiaEtl({ trabajo }) {
  return (
    <>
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
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--acero-texto)", textDecoration: "none", fontWeight: "500" }}
            >
              <span>📁</span> {fuente.nombre} ↗
            </a>
          ))}
        </div>
        <p style={{ marginTop: "1rem", fontSize: "0.9rem" }}>{trabajo.notaFuentes}</p>
      </section>

      <section className="bloque-ficha">
        <h2>03. Justificación técnica</h2>
        <p>Se seleccionó un stack simple y reproducible, adecuado para archivos CSV anuales de tamaño pequeño con formatos irregulares:</p>
        <div style={estiloNota}>
          <strong>Python:</strong> Lenguaje principal para recorrer los archivos de cada año y ejecutar el flujo completo.
        </div>
        <div style={estiloNota}>
          <strong>Pandas:</strong> Limpieza de nombres y totales, paso de meses a filas y conversión de unidades.
        </div>
        <div style={estiloNota}>
          <strong>SQLite:</strong> Base de datos en un solo archivo, sin servidor, que permite analizar los resultados con SQL.
        </div>
        <p style={{ marginTop: "1.5rem", marginBottom: 0, fontSize: "0.8rem" }}>🐍 cargar_sqlite.py (Pandas)</p>
        <BloqueCodigo codigo={trabajo.codigoPandas} />
      </section>

      <section className="bloque-ficha">
        <h2>04. Transformación y limpieza de datos</h2>
        {trabajo.pasosTransformacion.map((paso) => (
          <div key={paso.titulo} style={estiloNota}>
            <h3>{paso.titulo}</h3> {paso.descripcion}
            <BloqueCodigo codigo={paso.codigo} />
          </div>
        ))}
      </section>

      <section className="bloque-ficha">
        <h2>05. Incidencias de calidad</h2>
        {trabajo.incidencias.map((incidencia) => (
          <div key={incidencia.hallazgo} style={estiloNota}>
            <strong>{incidencia.estado}: {incidencia.hallazgo}.</strong> {incidencia.tratamiento}
          </div>
        ))}
      </section>

      <section className="bloque-ficha">
        <h2>06. Carga en SQLite</h2>
        <p>El script guarda el resultado en la base de datos <strong>energia.db</strong>, con tres tablas:</p>
        <ul>
          {trabajo.tablas.map((tabla) => (
            <li key={tabla.nombre}><strong>{tabla.nombre}</strong> · {tabla.detalle}</li>
          ))}
        </ul>
        <BloqueCodigo codigo={trabajo.codigoGuardado} />
        <p style={{ marginTop: "1rem" }}>
          <a href="https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/cargar_sqlite.py" target="_blank" rel="noopener noreferrer">
            💻 Ver código fuente en Python ↗
          </a>
        </p>
      </section>
    </>
  );
}

function VistaEnergiaSql({ trabajo }) {
  return (
    <>
      <section className="bloque-ficha">
        <h2>01. Objetivo</h2>
        <p>{trabajo.objetivo}</p>
      </section>

      <section className="bloque-ficha">
        <h2>02. Preguntas de análisis</h2>
        <ol>
          {trabajo.preguntas.map((pregunta) => (
            <li key={pregunta}>{pregunta}</li>
          ))}
        </ol>
        <p style={estiloNota}>Las cinco preguntas están respondidas abajo.</p>
      </section>

      {trabajo.consultas.map((consulta) => (
        <section className="bloque-ficha" key={consulta.titulo}>
          <h2>{consulta.titulo}</h2>
          <p>{consulta.descripcion}</p>
          <BloqueCodigo codigo={consulta.codigo} />

          <p style={{ marginTop: "1.5rem", fontSize: "0.85rem" }}>{consulta.unidad}</p>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem", textAlign: "right", whiteSpace: "nowrap" }}>
              <thead>
                <tr>
                  {consulta.columnas.map((columna) => (
                    <th key={columna} style={{ padding: "0.5rem", borderBottom: "2px solid var(--acero)", color: "var(--marino)", whiteSpace: "normal", verticalAlign: "bottom" }}>{columna}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {consulta.filas.map((fila) => (
                  <tr key={fila.join("|")}>
                    {fila.map((valor, i) => (
                      <td key={consulta.columnas[i]} style={{ padding: "0.5rem", borderBottom: "1px solid var(--acero-claro)" }}>{valor}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul style={{ marginTop: "1rem" }}>
            {consulta.lecturas.map((lectura) => (
              <li key={lectura}>{lectura}</li>
            ))}
          </ul>

          <p style={{ marginTop: "1rem" }}>
            <a href="https://github.com/HaroldTrabajo-BI/Proyectos-BI/blob/main/proyecto-energia/analisis.py" target="_blank" rel="noopener noreferrer">
              💻 Ver código de las consultas ↗
            </a>
          </p>
        </section>
      ))}
    </>
  );
}

/* FLUJO DEL PROCESO ETL DEL CASO DE ESTUDIO 2 */

const pasosFlujoEnergia = [
  { etapa: "FUENTES DE DATOS", imagen: "fuente.png", titulo: "15 archivos CSV oficiales", detalle: "Generación y facturación, más mi catálogo de plantas" },
  { etapa: "EXTRACCIÓN", imagen: "codigo.png", titulo: "Python + Pandas", detalle: "Lectura de los archivos de cada año" },
  { etapa: "TRANSFORMACIÓN", imagen: "transformacion.png", detalle: "Pandas: unifica nombres, quita totales, pasa los meses a filas y convierte MWh a kWh" },
  { etapa: "VALIDACIÓN", icono: "check", titulo: "Controles de calidad", detalle: "Negativos, meses copiados y precio por kWh", dorado: true },
  { etapa: "CARGA", icono: "base", titulo: "Base lista para SQL", detalle: "energia.db con 3 tablas" },
];

function FlujoEnergia() {
  const trazo = { width: 26, height: 26, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true };

  return (
    <aside>
      <div style={{ background: "var(--marino)", border: "1px solid var(--marino-hover)", borderRadius: "16px", padding: "1.5rem", color: "#F8FAFC", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)", fontSize: "0.85rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem", borderBottom: "1px solid var(--marino-hover)", paddingBottom: "1rem" }}>
          <div style={{ width: "40px", height: "40px", borderRadius: "8px", border: "1px solid #9DB9D8", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(85, 126, 166, 0.1)", color: "var(--dorado)", flexShrink: 0 }}>
            <Icono tipo="rayo" />
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#F8FAFC" }}>Flujo del proceso ETL</h3>
            <p style={{ margin: 0, fontSize: "0.75rem", color: "#94A3B8" }}>Generación y facturación · Electricidad en Panamá</p>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "center" }}>
          {pasosFlujoEnergia.map((paso, i) => {
            const borde = paso.dorado ? "var(--dorado)" : "var(--acero)";
            const color = paso.dorado ? "var(--dorado)" : "#9DB9D8";
            const fondo = paso.dorado ? "rgba(217, 179, 112, 0.2)" : "rgba(85, 126, 166, 0.2)";
            return (
              <Fragment key={paso.etapa}>
                {i > 0 && (
                  <div style={{ color, fontSize: "1.2rem", fontWeight: "bold", textShadow: `0 0 8px ${color}`, margin: "0.2rem 0" }}>↓</div>
                )}
                <div style={{ width: "100%", background: "var(--marino-oscuro)", border: `1px solid ${borde}`, borderRadius: "12px", padding: "1rem" }}>
                  <div style={{ display: "inline-block", background: fondo, color, padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", marginBottom: "0.75rem" }}>
                    {paso.etapa}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                    <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: `1px dashed ${borde}`, display: "flex", alignItems: "center", justifyContent: "center", color, flexShrink: 0 }}>
                      {paso.imagen && <img src={paso.imagen} alt="" style={{ width: "90%", height: "90%", objectFit: "cover" }} />}
                      {paso.icono === "check" && (
                        <svg {...trazo}>
                          <circle cx="12" cy="12" r="9" />
                          <path d="m8 12 3 3 5-6" />
                        </svg>
                      )}
                      {paso.icono === "base" && (
                        <svg {...trazo}>
                          <ellipse cx="12" cy="5" rx="8" ry="3" />
                          <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
                          <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
                        </svg>
                      )}
                    </div>
                    <div>
                      {paso.titulo && <div style={{ fontWeight: "600", color: "#E2E8F0" }}>{paso.titulo}</div>}
                      <div style={{ fontSize: "0.75rem", color: paso.titulo ? "#94A3B8" : "#CBD5E1" }}>{paso.detalle}</div>
                    </div>
                  </div>
                </div>
              </Fragment>
            );
          })}
        </div>
      </div>
    </aside>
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
            {trabajo.id === "energia-etl" ? (
              <VistaEnergiaEtl trabajo={trabajo} />
            ) : trabajo.id === "energia-sql" ? (
              <VistaEnergiaSql trabajo={trabajo} />
            ) : esMetro ? (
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
                        style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", color: "var(--acero-texto)", textDecoration: "none", fontWeight: "500" }}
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
                    <div style={{ background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)" }}>
                      <strong>Python:</strong> Lenguaje principal para la automatización del script y la gestión del flujo completo.
                    </div>

                    <div style={{ background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)" }}>
                      <strong>Pandas:</strong> Limpieza y normalización de columnas, reconstrucción del total mensual de pasajeros y validación de las series.
                    </div>
                  </div>

                  <div style={{ 
                    background: "var(--marino-oscuro)", 
                    color: "#E2E8F0", 
                    padding: "1.25rem", 
                    borderRadius: "8px", 
                    marginTop: "1.5rem", 
                    fontFamily: "monospace", 
                    fontSize: "0.85rem",
                    overflowX: "auto",
                    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"}}>

                    <div style={{ color: "#94A3B8", marginBottom: "0.5rem", fontSize: "0.75rem", borderBottom: "1px solid var(--marino-hover)", paddingBottom: "0.3rem" }}>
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
                      <div style={{ background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)", fontSize: "0.9rem" }}>
                        <strong>User-Agent:</strong> Establece una cabecera que identifica la solicitud HTTP con información similar a la de un navegador web.
                      </div>

                      <div style={{ background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)", fontSize: "0.9rem" }}>
                        <strong>status_code == 200:</strong> Solo guarda el archivo si el portal responde bien y trae contenido; de lo contrario no sobrescribe nada.
                      </div>

                      <div style={{ background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)", fontSize: "0.9rem" }}>
                        <strong>Respaldo local:</strong> Si la descarga falla, usa la copia de la carpeta datos y lo registra en el informe de validación. Si tampoco hay copia, se detiene con un error claro.
                      </div>
                    </div>

                    <div style={{ 
                      background: "var(--marino-oscuro)", 
                      color: "#E2E8F0", 
                      padding: "1.25rem", 
                      borderRadius: "8px",
                      marginTop: "1.5rem", 
                      fontFamily: "monospace", 
                      fontSize: "0.85rem",
                      overflowX: "auto",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)"}}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem", fontSize: "0.75rem", borderBottom: "1px solid var(--marino-hover)", paddingBottom: "0.3rem", color: "#94A3B8" }}>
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
                      style={{ marginTop: "1.25rem", background: "var(--fondo)", padding: "0.75rem 1rem", borderRadius: "6px", borderLeft: "4px solid var(--acero)", fontSize: "0.9rem" }}
                    >
                      <h3>{paso.titulo}</h3> {paso.descripcion}

                      <ul style={{ margin: 0, paddingLeft: "1.25rem", color: "#475569", display: "flex", flexDirection: "column", gap: "0.5rem", fontSize: "0.9rem", marginTop: "0.5rem" }}>
                        {paso.puntos.map((punto) => (
                          <li key={punto.termino}><strong>{punto.termino}</strong> {punto.texto}</li>
                        ))}
                      </ul>

                      <div style={{ background: "var(--marino-oscuro)", color: "#E2E8F0", padding: "1.25rem", borderRadius: "8px", marginTop: "0.75rem", fontFamily: "monospace", fontSize: "0.85rem", overflowX: "auto" }}>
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
                      <span key={herramienta} style={{ background: "var(--acero-claro)", padding: "0.4rem 0.8rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "500", color: "var(--marino)" }}>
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
                    background: "var(--marino)", 
                    borderRadius: "16px", 
                    padding: "1.5rem", 
                    border: "1px solid var(--marino-hover)", 
                    color: "#F8FAFC", 
                    marginTop: "1rem",
                    boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)"}}>
                    <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#d7d7d7" }}>Vista general del Dashboard</h3>
                    

                    {/*IMAGEN DEL DASHBOARD Vista General*/}
                    <div style={{ marginBottom: "1.25rem", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--marino-hover)" }}>
                      <img 
                        src={`${import.meta.env.BASE_URL}reporte-metro/VistaGeneral.png`}
                        alt="Vista previa del dashboard" 
                        style={{ width: "100%", height: "auto", display: "block" }} 
                      />
                    </div>

                    <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#d7d7d7" }}>Vista filtro por año</h3>
                    {/*IMAGEN DEL DASHBOARD Vista Filtro por año*/}
                    <div style={{ marginBottom: "1.25rem", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--marino-hover)" }}>
                      <img 
                        src={`${import.meta.env.BASE_URL}reporte-metro/VistaFiltroAnio.png`}
                        alt="Vista previa del dashboard" 
                        style={{ width: "100%", height: "auto", display: "block" }} 
                      />
                    </div>

                    <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#d7d7d7" }}>Vista filtro por ingreso</h3>
                    {/*IMAGEN DEL DASHBOARD Vista Filtro por ingreso*/}
                    <div style={{ marginBottom: "1.25rem", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--marino-hover)" }}>
                      <img 
                        src={`${import.meta.env.BASE_URL}reporte-metro/VistaIngresos.png`}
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
                        style={{ background: "var(--dorado)", color: "var(--marino)", padding: "0.6rem 1.2rem", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "0.85rem", display: "inline-flex", alignItems: "center", gap: "0.4rem" }}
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
                                1.016 millones de pasajeros
                            </strong>

                            <p>
                                Pasajeros estimados de ambas líneas entre 2018 y 2026 (año parcial). La Línea 2 inició operaciones en 2019, por lo que sus datos comienzan ese año.
                            </p>
                        </article>
                        {/* Segunda tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                EFECTO DE LA PANDEMIA
                            </span>

                            <h3>
                                ¿Cuánto cayó la demanda en 2020 y cuánto cayó el servicio?
                            </h3>

                            <strong className="valor-hallazgo">
                                −61% de pasajeros, −19% de kilómetros
                            </strong>

                            <p>
                                En la Línea 1 los pasajeros bajaron de 101,5 a 39,6 millones, mientras los kilómetros recorridos bajaron de 3,05 a 2,46 millones. El servicio siguió operando casi completo con mucha menos gente: los pasajeros por kilómetro pasaron de 33 a 16.
                            </p>
                        </article>
                        {/* Tercera tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                RECUPERACIÓN
                            </span>

                            <h3>
                                ¿Recuperó la Línea 1 su demanda de antes de la pandemia?
                            </h3>

                            <strong className="valor-hallazgo">
                                Casi: 86% del nivel de 2019
                            </strong>

                            <p>
                                En 2024 la Línea 1 movió 87,7 millones de pasajeros frente a 101,5 millones en 2019. Los pasajeros por kilómetro llegaron a 31, frente a 33 en 2019.
                            </p>
                                
                        </article>
                        {/* Cuarta tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                AÑO 2025
                            </span>

                            <h3>
                                ¿Cómo se comportó la demanda de la Línea 1 en 2025?
                            </h3>

                            <strong className="valor-hallazgo">
                                85,8 millones, −2,2% frente a 2024
                            </strong>

                            <p>
                                La demanda se mantuvo estable. Al archivo de kilómetros de 2025 le falta diciembre, por lo que la eficiencia de ese año se compara solo con meses completos.
                            </p>
                        </article>
                        {/* Quinta tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                INGRESOS NO TARIFARIOS
                            </span>

                            <h3>
                                ¿Qué parte de los ingresos propios no depende de los pasajes?
                            </h3>

                            <strong className="valor-hallazgo">
                                3,9%
                            </strong>

                            <p>
                                Los ingresos no tarifarios suman 16,7 millones frente a 409,4 millones de los tarifarios. Son ingresos propios del sistema y no incluyen subsidios.
                            </p>
                        </article>
                        {/* Sexta tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                PUBLICIDAD
                            </span>

                            <h3>
                                ¿Qué rubro domina los ingresos no tarifarios?
                            </h3>

                            <strong className="valor-hallazgo">
                                Publicidad: cerca del 60%
                            </strong>

                            <p>
                                En 2025 aportó 1,38 millones de los 2,31 millones no tarifarios. En 2026 su promedio mensual es un 22% mayor que el de 2025 (se compara por promedio porque 2026 está incompleto).
                            </p>
                        </article>
                        {/* Séptima tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                VALIDACIÓN CON TARIFAS
                            </span>

                            <h3>
                                ¿Qué confirma que los datos están bien reconstruidos?
                            </h3>

                            <strong className="valor-hallazgo">
                                El salto de mayo de 2019
                            </strong>

                            <p>
                                El ingreso por pasajero sube cuando la Línea 2 empieza a cobrar B/. 0,50 (decreto 91/2019), frente a B/. 0,35 de la Línea 1 (decreto 367/2014). Se mide por entrada registrada, por eso un transbordo cuenta dos veces.
                            </p>
                        </article>
                        {/* Octava tarjeta */}
                        <article className="tarjeta-hallazgo">
                            <span className="etiqueta-hallazgo">
                                CAJEROS AUTOMÁTICOS
                            </span>

                            <h3>
                                ¿Qué pasó con los ingresos por cajeros en 2026?
                            </h3>

                            <strong className="valor-hallazgo">
                                Casi 4 veces el total de 2025
                            </strong>

                            <p>
                                De enero a agosto de 2026 suman 1,27 millones, frente a 335 mil en todo 2025. El aumento aparece como escalones mensuales repetidos. Se conservó el dato y la causa no está confirmada.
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
                      <span key={herramienta} style={{ background: "var(--acero-claro)", padding: "0.4rem 0.8rem", borderRadius: "6px", fontSize: "0.85rem", fontWeight: "500", color: "var(--marino)" }}>
                        {herramienta}
                      </span>
                    ))}
                  </div>
                </section>
              </>
            )}
          </div>

          {trabajo.id === "energia-etl" && <FlujoEnergia />}

          {/* LA BARRA LATERAL DEL ETL SOLO APARECE EN EL METRO DE PANAMÁ */}
          {esMetro && (
            <aside>
              <div style={{ 
                background: "var(--marino)", 
                border: "1px solid var(--marino-hover)", 
                borderRadius: "16px", 
                padding: "1.5rem", 
                color: "#F8FAFC",
                boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
                fontSize: "0.85rem"
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem", borderBottom: "1px solid var(--marino-hover)", paddingBottom: "1rem" }}>
                  <div style={{ width: "40px", height: "40px", borderRadius: "8px", overflow: "hidden", border: "1px solid #9DB9D8", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(85, 126, 166, 0.1)" }}>
                    <img src="tren.png" alt="Icono Tren" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: "1.1rem", fontWeight: "700", color: "#F8FAFC" }}>Flujo del proceso ETL</h3>
                    <p style={{ margin: 0, fontSize: "0.75rem", color: "#94A3B8" }}>Demanda, ingresos y operación · Metro de Panamá</p>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "center" }}>
                  
                  <div style={{ width: "100%", background: "var(--marino-oscuro)", border: "1px solid var(--acero)", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(85, 126, 166, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(85, 126, 166, 0.2)", color: "#9DB9D8", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      FUENTES DE DATOS
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed var(--acero)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(85, 126, 166, 0.05)", color: "#9DB9D8", flexShrink: 0 }}>
                        <img src="fuente.png" alt="Icono Fuente" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>5 archivos CSV oficiales</div>
                        <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Demanda, ingresos y kilometraje</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "#9DB9D8", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #9DB9D8", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "var(--marino-oscuro)", border: "1px solid var(--acero)", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(85, 126, 166, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(85, 126, 166, 0.2)", color: "#9DB9D8", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      EXTRACCIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed var(--acero)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(85, 126, 166, 0.05)", color: "#9DB9D8", flexShrink: 0 }}>
                        <img src="codigo.png" alt="Icono Extracción" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>Python + Requests</div>
                        <div style={{ fontSize: "0.75rem", color: "#94A3B8" }}>Descarga con respaldo local</div>
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "#9DB9D8", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #9DB9D8", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "var(--marino-oscuro)", border: "1px solid var(--acero)", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(85, 126, 166, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(85, 126, 166, 0.2)", color: "#9DB9D8", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      TRANSFORMACIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed var(--acero)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(85, 126, 166, 0.05)", color: "#9DB9D8", flexShrink: 0 }}>
                        <img src="transformacion.png" alt="Icono Transformación" style={{ width: "90%", height: "90%", objectFit: "cover" }} />
                      </div>
                      <div style={{ fontSize: "0.78rem", color: "#CBD5E1" }}>
                        Pandas: normaliza montos, corrige períodos y reconstruye el total mensual de pasajeros
                      </div>
                    </div>
                  </div>

                  <div style={{ color: "var(--dorado)", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px var(--dorado)", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "var(--marino-oscuro)", border: "1px solid var(--dorado)", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(217, 179, 112, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(217, 179, 112, 0.2)", color: "var(--dorado)", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      VALIDACIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed var(--dorado)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(217, 179, 112, 0.05)", color: "var(--dorado)", flexShrink: 0 }}>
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

                  <div style={{ color: "#9DB9D8", fontSize: "1.2rem", fontWeight: "bold", textShadow: "0 0 8px #9DB9D8", margin: "0.2rem 0" }}>↓</div>

                  <div style={{ width: "100%", background: "var(--marino-oscuro)", border: "1px solid var(--acero)", borderRadius: "12px", padding: "1rem", boxShadow: "0 0 15px rgba(85, 126, 166, 0.15)" }}>
                    <div style={{ display: "inline-block", background: "rgba(85, 126, 166, 0.2)", color: "#9DB9D8", padding: "0.2rem 0.6rem", borderRadius: "20px", fontSize: "0.7rem", fontWeight: "700", letterSpacing: "0.05em", textTransform: "uppercase", marginBottom: "0.75rem" }}>
                      CONSOLIDACIÓN
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <div style={{ width: "48px", height: "48px", borderRadius: "8px", border: "1px dashed var(--acero)", display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(85, 126, 166, 0.05)", color: "#9DB9D8", flexShrink: 0 }}>
                        <img src="datosFinal.png" alt="Icono Consolidación" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: "600", color: "#E2E8F0" }}>Tablas listas para Power BI</div>
                        <div style={{ fontSize: "0.75rem", color: "#9DB9D8" }}>4 CSV + informe_validacion.csv</div>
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
          path="/proyectos2"
          element={
            <PaginaCategoria categoriaId="proyectos2" />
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
