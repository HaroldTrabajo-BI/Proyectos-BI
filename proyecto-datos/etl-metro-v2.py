"""
=============================================================================
PROYECTO: Pipeline ETL - Metro de Panamá (demanda, ingresos y operación)
DESCRIPCIÓN: Consolida las fuentes publicadas por Metro de Panamá S.A. en el
             portal de Datos Abiertos, aplica validaciones de calidad y deja
             los resultados en formato largo para su análisis.
AUTOR: Harold Torres
=============================================================================
"""

import pandas as pd
import requests
import calendar
import re
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CARPETA_DATOS = os.path.join(BASE_DIR, 'datos')
CARPETA_SALIDA = os.path.join(BASE_DIR, 'procesado')

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

MAPEO_MESES = {
    'ene': 1, 'feb': 2, 'mar': 3, 'abr': 4, 'may': 5, 'jun': 6,
    'jul': 7, 'ago': 8, 'sep': 9, 'oct': 10, 'nov': 11, 'dic': 12}

#URL de descarga de cada archivo en el portal de Datos Abiertos.
URLS = {
    'demanda-de-usuarios-a-agosto-2026-linea-1.csv': "https://www.datosabiertos.gob.pa/dataset/fc61ee7e-517c-4ea9-9404-8acd8342734e/resource/282f3fd6-c45d-4be0-92e3-0a6574007298/download/demanda-de-usuarios-a-agosto-2026-linea-1.csv",
    'demanda-de-usuarios-a-agosto-2026-linea-2.csv': "https://www.datosabiertos.gob.pa/dataset/fc61ee7e-517c-4ea9-9404-8acd8342734e/resource/e61f93cd-bbd8-4fa5-95e9-39ec98308590/download/demanda-de-usuarios-a-agosto-2026-linea-2.csv",
    'ingresos-tarifarios-mpsa-2017-2026.csv': "https://www.datosabiertos.gob.pa/dataset/193f3fc5-6b26-4152-844a-dcf4d3c0ddb9/resource/9d0ca1d4-ee05-42fe-b873-d3dabd49e9f3/download/ingresos-tarifarios-mpsa-2017-2026.csv",
    'ingresos-no-tarifarios-2018-a-agosto-2026.csv': "https://www.datosabiertos.gob.pa/dataset/ae59ba1a-e5c3-45d6-a131-de398016ba5e/resource/61abcf0d-79d5-4ba7-9ade-02cba0ac01c1/download/ingresos-no-tarifarios-2018-a-agosto-2026.csv",
    'rodadura-de-trenes-de-2018-a-octubre-2026-linea-1.csv': "https://www.datosabiertos.gob.pa/dataset/5d9d20ed-cc68-434a-bf79-32999f2cb230/resource/1016d922-fe46-40af-87a4-366f2f562119/download/rodadura-de-trenes-de-2018-a-octubre-2026-linea-1.csv",
}

#Registro de todo lo que el pipeline corrige o detecta
incidencias = []


#=============================================================================
# FUNCIONES DE APOYO
#=============================================================================

def registrar(fuente, detalle):
    """Guarda una incidencia para el informe final de validación."""
    incidencias.append({'Fuente': fuente, 'Detalle': detalle})
    print(f"   [!] {detalle}")


def obtener(archivo):
    """
    Devuelve la ruta local del archivo, descargándolo primero si hay URL.
    Si la descarga falla, usa la copia que ya está en disco. Así el pipeline
    sigue funcionando sin conexión o si el portal cambia un enlace, y deja
    constancia de cuál de las dos fuentes se usó.
    """
    ruta = os.path.join(CARPETA_DATOS, archivo)
    url = URLS.get(archivo)

    if url:
        try:
            respuesta = requests.get(url, headers=HEADERS, timeout=30)
            if respuesta.status_code == 200 and respuesta.content:
                os.makedirs(CARPETA_DATOS, exist_ok=True)
                with open(ruta, 'wb') as f:
                    f.write(respuesta.content)
                print(f"   Descargado del portal: {archivo}")
                return ruta
            registrar('Descarga',
                      f"{archivo}: el portal respondió {respuesta.status_code}. "
                      f"Se usa la copia local.")
        except requests.RequestException:
            registrar('Descarga',
                      f"{archivo}: no se pudo conectar al portal. "
                      f"Se usa la copia local.")

    if not os.path.exists(ruta):
        raise FileNotFoundError(
            f"No existe {ruta} y no se pudo descargar. "
            f"Descarga el archivo manualmente del portal de Datos Abiertos.")
    return ruta


def es_periodo(texto):
    """Verifica si el texto tiene la forma 'ene-18'."""
    return bool(re.match(r'^[a-z]{3}-\d{2}$', str(texto).strip().lower()))


def periodo_a_fecha(texto):
    """Convierte 'ene-18' en una fecha de tipo datetime (2018-01-01)."""
    abrev, anio = str(texto).strip().lower().split('-')
    return pd.Timestamp(year=2000 + int(anio), month=MAPEO_MESES[abrev], day=1)


def limpiar_monto(texto):
    """
    Convierte ' B/.2,134,505.45 ' en 2134505.45
    Maneja ceros escritos como ' B/.-   ', celdas vacías y valores negativos
    escritos como '-B/.138,060.34' (notas de crédito).
    """
    if pd.isna(texto):
        return 0.0
    valor = str(texto).replace('B/.', '').replace(',', '').strip()
    if valor in ('', '-'):
        return 0.0
    return float(valor)


def limpiar_kilometros(texto):
    """
    Convierte los kilómetros a número.
    El archivo usa coma como separador de miles, pero en algunas filas aparece
    un punto en su lugar ('9.844' debería ser 9844).
    """
    if pd.isna(texto):
        return None
    valor = str(texto).strip()
    if valor == '':
        return None
    #Punto seguido de exactamente tres dígitos: separador de miles mal escrito
    if re.match(r'^-?\d+\.\d{3}$', valor):
        valor = valor.replace('.', '')
    return float(valor.replace(',', ''))


def dias_del_mes(fecha):
    """
    Cuenta cuántos días laborables, sábados y domingos tiene el mes.
    Se usa para reconstruir el total mensual a partir de los promedios diarios
    que publica el Metro.
    """
    total = calendar.monthrange(fecha.year, fecha.month)[1]
    laborables = sabados = domingos = 0
    for dia in range(1, total + 1):
        nombre = calendar.weekday(fecha.year, fecha.month, dia)
        if nombre == 5:
            sabados += 1
        elif nombre == 6:
            domingos += 1
        else:
            laborables += 1
    return laborables, sabados, domingos


def leer_crudo(archivo, fila_inicio):
    """
    Lee el archivo saltando el encabezado institucional y devuelve solo las
    filas cuyo primer campo es un período válido.
    """
    ruta = obtener(archivo)
    df = pd.read_csv(ruta, sep=';', skiprows=fila_inicio, header=None,
                     encoding='latin-1', dtype=str)
    df = df[df[0].apply(es_periodo)].copy()
    return df.reset_index(drop=True)


def corregir_periodos_fuera_de_orden(df, fuente):
    """
    Detecta filas cuyo año rompe la secuencia y lo corrige.
    En el archivo de ingresos tarifarios hay una fila escrita como 'ago-21'
    entre 'jul-17' y 'sep-17': es agosto de 2017 mal etiquetado.
    """
    fechas = df[0].apply(periodo_a_fecha).tolist()
    for i in range(1, len(fechas)):
        previa, actual = fechas[i - 1], fechas[i]
        mes_esperado = previa.month % 12 + 1
        anio_esperado = previa.year + (1 if previa.month == 12 else 0)
        if actual.month == mes_esperado and actual.year != anio_esperado:
            registrar(fuente,
                      f"Período '{df.iloc[i, 0]}' rompe la secuencia tras "
                      f"'{df.iloc[i-1, 0]}'. Se corrige a {anio_esperado}.")
            fechas[i] = pd.Timestamp(year=anio_esperado, month=mes_esperado, day=1)
    df['Fecha'] = fechas
    return df


#=============================================================================
# PROCESAMIENTO DE CADA FUENTE
#=============================================================================

def procesar_demanda(archivo, linea):
    """
    Demanda de usuarios: promedio diario de pasajeros por tipo de día.

    IMPORTANTE: las columnas del archivo NO son totales del mes, son promedios
    diarios. Sumarlas directamente produce una cifra sin significado. Por eso
    se reconstruye el total multiplicando cada promedio por la cantidad de días
    de ese tipo que tiene el mes.
    """
    print(f"\nProcesando demanda de la Línea {linea}...")
    df = leer_crudo(archivo, 5)
    df = corregir_periodos_fuera_de_orden(df, f'Demanda L{linea}')

    df['Linea'] = linea
    for col, nombre in [(1, 'Prom_Laborable'), (2, 'Prom_Sabado'), (3, 'Prom_Feriado')]:
        df[nombre] = df[col].str.replace(',', '').astype(float)

    dias = df['Fecha'].apply(dias_del_mes)
    df['Dias_Laborables'] = [d[0] for d in dias]
    df['Dias_Sabados'] = [d[1] for d in dias]
    df['Dias_Domingos'] = [d[2] for d in dias]

    df['Pasajeros_Estimados'] = (
        df['Prom_Laborable'] * df['Dias_Laborables'] +
        df['Prom_Sabado'] * df['Dias_Sabados'] +
        df['Prom_Feriado'] * df['Dias_Domingos'])

    salida = df[['Fecha', 'Linea', 'Prom_Laborable', 'Prom_Sabado', 'Prom_Feriado',
                 'Dias_Laborables', 'Dias_Sabados', 'Dias_Domingos',
                 'Pasajeros_Estimados']]
    print(f"   {len(salida)} meses procesados")
    return salida


def procesar_tarifarios(archivo):
    """
    Ingresos tarifarios: pasajeros y monto por categoría de usuario.
    Es la fuente exacta para conteos de pasajeros, aunque no separa por línea.
    Se entrega en formato largo, una fila por mes y categoría.
    """
    print("\nProcesando ingresos tarifarios...")
    df = leer_crudo(archivo, 5)
    df = corregir_periodos_fuera_de_orden(df, 'Ingresos tarifarios')

    #Cada categoría ocupa dos columnas: pasajeros y monto
    categorias = {
        'Monedero': (1, 2),
        'Estudiantes': (3, 4),
        'Jubilados y tercera edad': (5, 6),
        'Discapacitados': (7, 8),
        'Tarifas especiales': (9, 10)}

    registros = []
    for nombre, (col_pax, col_monto) in categorias.items():
        registros.append(pd.DataFrame({
            'Fecha': df['Fecha'],
            'Categoria': nombre,
            'Pasajeros': df[col_pax].str.replace(',', '').astype(float),
            'Monto': df[col_monto].apply(limpiar_monto)}))

    salida = pd.concat(registros, ignore_index=True).sort_values(['Fecha', 'Categoria'])
    print(f"   {df.shape[0]} meses x {len(categorias)} categorías = {len(salida)} filas")
    return salida.reset_index(drop=True)


def procesar_no_tarifarios(archivo):
    """
    Ingresos no tarifarios: publicidad, alquileres, telecomunicaciones y
    penalizaciones. Son ingresos contractuales, no ligados a la demanda.

    El archivo tiene dos columnas llamadas igual ('Nota de Crédito'), por eso
    los nombres se definen aquí en lugar de leerlos del encabezado.
    """
    print("\nProcesando ingresos no tarifarios...")
    df = leer_crudo(archivo, 6)
    df = corregir_periodos_fuera_de_orden(df, 'Ingresos no tarifarios')

    conceptos = {
        1: ('Publicidad', 'Publicidad'),
        2: ('Publicidad', 'Nota de crédito publicidad'),
        3: ('Arrendamiento de espacios', 'Cajeros automáticos'),
        4: ('Arrendamiento de espacios', 'Antenas y señal telefónica'),
        5: ('Arrendamiento de espacios', 'Máquinas expendedoras'),
        6: ('Telecomunicaciones', 'Ancho de banda'),
        7: ('Telecomunicaciones', 'Consorcio de conectividad'),
        8: ('Telecomunicaciones', 'Canon de espacios y kioscos'),
        9: ('Telecomunicaciones', 'Nota de crédito telecomunicaciones'),
        10: ('Uso de instalaciones', 'Grabaciones'),
        11: ('Uso de instalaciones', 'Fotos'),
        12: ('Uso de instalaciones', 'Otros')}

    registros = []
    for col, (grupo, concepto) in conceptos.items():
        if col not in df.columns:
            registrar('Ingresos no tarifarios',
                      f"La columna esperada '{concepto}' no existe en el archivo.")
            continue
        registros.append(pd.DataFrame({
            'Fecha': df['Fecha'],
            'Grupo': grupo,
            'Concepto': concepto,
            'Monto': df[col].apply(limpiar_monto)}))

    salida = pd.concat(registros, ignore_index=True).sort_values(['Fecha', 'Concepto'])

    negativos = (salida['Monto'] < 0).sum()
    if negativos:
        registrar('Ingresos no tarifarios',
                  f"{negativos} montos negativos (notas de crédito). Se conservan.")

    print(f"   {df.shape[0]} meses x {len(conceptos)} conceptos = {len(salida)} filas")
    return salida.reset_index(drop=True)


def procesar_rodadura(archivo, linea):
    """
    Kilometraje por tren. El archivo viene en formato ancho (una columna por
    tren) y se convierte a formato largo. Aquí se concentran casi todos los
    problemas de calidad del conjunto de datos, por eso lleva seis validaciones.

    NOTA: solo se procesa la Línea 1. El archivo de la Línea 2 fue descartado
    por inconsistencias en 13 de sus 87 meses (meses repetidos con valores
    idénticos, meses completos en cero y valores hasta 80 veces superiores a
    la mediana de la flota).
    """
    print(f"\nProcesando kilometraje de la Línea {linea}...")
    ruta = obtener(archivo)
    fuente = f'Kilometraje L{linea}'

    #La fila 5 trae los identificadores de tren (T1101, T1102, ...)
    encabezado = pd.read_csv(ruta, sep=';', skiprows=4, nrows=1, header=None,
                             encoding='latin-1', dtype=str).iloc[0]
    trenes = {i: str(v).strip() for i, v in encabezado.items()
              if pd.notna(v) and str(v).strip().startswith('T')}

    df = leer_crudo(archivo, 5)
    df = corregir_periodos_fuera_de_orden(df, fuente)
    columnas = list(trenes.keys())

    #1. Filas completamente repetidas: mismo período y mismos valores
    duplicadas = df.duplicated(subset=[0] + columnas, keep='first')
    if duplicadas.any():
        for per in df.loc[duplicadas, 0].unique():
            registrar(fuente, f"Fila duplicada exacta para '{per}'. Se elimina la repetida.")
        df = df[~duplicadas].copy()

    #2. Mismo período repetido con valores distintos: no se puede saber cuál
    #es correcto, pero dejar ambos duplicaría el mes en cualquier suma.
    repetidos = df[0][df[0].duplicated(keep=False)]
    for per in repetidos.unique():
        registrar(fuente,
                  f"El período '{per}' aparece {int((df[0] == per).sum())} veces con "
                  f"valores distintos. Se conserva la primera fila.")
    df = df[~df[0].duplicated(keep='first')].copy()

    #3. Meses distintos con valores idénticos en todos los trenes: sospechoso
    firma = df[columnas].astype(str).agg('|'.join, axis=1)
    repetidas = firma.duplicated(keep=False)
    if repetidas.any():
        for periodos in df.loc[repetidas].groupby(firma[repetidas])[0].apply(list):
            registrar(fuente,
                      f"Meses con valores idénticos en los {len(columnas)} trenes: "
                      f"{', '.join(periodos)}. Se conservan, revisar en la fuente.")

    #4. Meses ausentes dentro del rango
    esperados = pd.date_range(df['Fecha'].min(), df['Fecha'].max(), freq='MS')
    for f in esperados.difference(df['Fecha']):
        registrar(fuente,
                  f"Falta el mes {f.strftime('%Y-%m')} en el archivo original. "
                  f"Ese año queda incompleto para comparaciones anuales.")

    registros = []
    for col, tren in trenes.items():
        registros.append(pd.DataFrame({
            'Fecha': df['Fecha'],
            'Linea': linea,
            'Tren': tren,
            'Kilometros': df[col].apply(limpiar_kilometros)}))

    salida = pd.concat(registros, ignore_index=True)

    #5. Un tren no puede recorrer kilómetros negativos
    negativos = salida['Kilometros'] < 0
    if negativos.any():
        for _, fila in salida[negativos].iterrows():
            registrar(fuente,
                      f"Kilometraje negativo ({fila['Kilometros']:.0f} km) en "
                      f"{fila['Tren']}, {fila['Fecha'].strftime('%Y-%m')}. "
                      f"Se marca como dato ausente.")
        salida.loc[negativos, 'Kilometros'] = None

    #6. Meses sin kilómetros en ningún tren: es ausencia de dato, no una
    #parada real de toda la flota.
    for periodo, serie in salida.groupby(salida['Fecha'].dt.to_period('M'))['Kilometros']:
        if (serie.fillna(0) == 0).all():
            registrar(fuente,
                      f"El mes {periodo} tiene cero kilómetros en los "
                      f"{len(trenes)} trenes. Se trata como dato ausente.")

    #7. Valores desproporcionados frente al comportamiento normal de la flota
    mediana = salida['Kilometros'].median()
    fuera_de_escala = salida[salida['Kilometros'] > mediana * 5]
    if not fuera_de_escala.empty:
        meses = sorted(fuera_de_escala['Fecha'].dt.strftime('%Y-%m').unique())
        registrar(fuente,
                  f"{len(fuera_de_escala)} valores superan 5 veces la mediana "
                  f"({mediana:,.0f} km). Meses afectados: {', '.join(meses)}. "
                  f"Máximo: {fuera_de_escala['Kilometros'].max():,.0f} km. "
                  f"Se conservan sin modificar.")

    salida = salida.sort_values(['Fecha', 'Tren'])
    print(f"   {df.shape[0]} meses x {len(trenes)} trenes = {len(salida)} filas")
    return salida.reset_index(drop=True)


#=============================================================================
# EJECUCIÓN DEL PIPELINE
#=============================================================================

FUENTES_DEMANDA = [
    ('demanda-de-usuarios-a-agosto-2026-linea-1.csv', 1),
    ('demanda-de-usuarios-a-agosto-2026-linea-2.csv', 2)]

#Solo Línea 1: el archivo de la Línea 2 se descartó por calidad insuficiente
FUENTES_RODADURA = [
    ('rodadura-de-trenes-de-2018-a-octubre-2026-linea-1.csv', 1)]

ARCHIVO_TARIFARIOS = 'ingresos-tarifarios-mpsa-2017-2026.csv'
ARCHIVO_NO_TARIFARIOS = 'ingresos-no-tarifarios-2018-a-agosto-2026.csv'

if __name__ == '__main__':
    os.makedirs(CARPETA_SALIDA, exist_ok=True)

    demanda = pd.concat([procesar_demanda(a, l) for a, l in FUENTES_DEMANDA],
                        ignore_index=True).sort_values(['Fecha', 'Linea'])

    tarifarios = procesar_tarifarios(ARCHIVO_TARIFARIOS)
    no_tarifarios = procesar_no_tarifarios(ARCHIVO_NO_TARIFARIOS)

    rodadura = pd.concat([procesar_rodadura(a, l) for a, l in FUENTES_RODADURA],
                         ignore_index=True)

    salidas = {
        'demanda_metro.csv': demanda,
        'ingresos_tarifarios.csv': tarifarios,
        'ingresos_no_tarifarios.csv': no_tarifarios,
        'kilometraje_trenes.csv': rodadura}

    print("\nGuardando archivos procesados...")
    for nombre, tabla in salidas.items():
        tabla.to_csv(os.path.join(CARPETA_SALIDA, nombre), index=False, encoding='utf-8')
        print(f"   {nombre}: {len(tabla):,} filas")

    #El informe de validación es parte del entregable, no un detalle
    informe = pd.DataFrame(incidencias)
    if not informe.empty:
        informe.to_csv(os.path.join(CARPETA_SALIDA, 'informe_validacion.csv'),
                       index=False, encoding='utf-8')
        print(f"   informe_validacion.csv: {len(informe)} incidencias")

    print(f"\nETL completado. Resultados en: {CARPETA_SALIDA}")