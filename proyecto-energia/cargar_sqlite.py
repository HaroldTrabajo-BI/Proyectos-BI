import os
import sqlite3
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
CARPETA = os.path.join(BASE_DIR, "datos")

# Equivalencias de empresas
empresas = {
    "CELSIA": "Celsia",
    "Celsia C A": "Celsia",
    "ENEL": "Enel Green Power",
    "Enel": "Enel Green Power",
    "IDEAL": "Ideal",
    "OTROS": "Otros",
    "PAN AM": "PANAM",
    "Pan Am": "PANAM",
    "AES Pmá": "AES Panamá",
    "AES Pma": "AES Panamá",
    "Minera Pma": "Minera Panamá",
    "H Eco Teribe": "Hidroecológica del Teribe",
    "Eco Teribe": "Hidroecológica del Teribe",
    "AES Colon": "AES Colón",
    "Hidro Caisan": "Hidro Caisán",
    "Eisa": "EISA",
}

# Equivalencias de plantas
plantas = {
    "B L M": "Bahía Las Minas",
    "BLM": "Bahía Las Minas",
    "B Las Minas": "Bahía Las Minas",
    "Gas Atlántico": "Gas Natural del Atlántico",
    "GANA": "Gas Natural del Atlántico",
    "Gas Natural": "Gas Natural del Atlántico",
    "Costa Norte": "Gas Natural del Atlántico",
    "M Lirio": "Monte Lirio",
    "Eisa": "Monte Lirio",
    "ACP": "Miraflores (ACP)",
    "Miraflores": "Miraflores (ACP)",
    "PanAm": "PANAM",
    "Pan Am": "PANAM",
    "Minera Pma": "Minera Panamá",
    "Esti": "Estí",
    "Bajo Frio": "Bajo Frío",
}

def leer_csv(ruta, codificacion="utf-8-sig", encabezado="infer"):
    try:
        return pd.read_csv(ruta, dtype=str, sep=None, engine="python",
                           encoding=codificacion, header=encabezado)
    except UnicodeDecodeError:
        return pd.read_csv(ruta, dtype=str, sep=None, engine="python",
                           encoding="latin-1", header=encabezado)


def unir_generacion(carpeta):
    tablas = []

    for archivo in sorted(os.listdir(carpeta)):
        if not archivo.startswith("generacion-"):
            continue

        anio = archivo.replace("generacion-", "").replace(".csv", "")
        if anio == "2020":
            df = leer_csv(os.path.join(carpeta, archivo), codificacion="cp850")
        else:
            df = leer_csv(os.path.join(carpeta, archivo))

        df = df.rename(columns={df.columns[0]: "Empresa", df.columns[1]: "Planta"})
        df["Anio"] = anio

        df = df.rename(columns={"sept": "septiembre", "oct": "octubre", "nov": "noviembre", "dic": "diciembre"})

        df = df[df["Planta"].str.strip().str.upper() != "TOTAL"]

        df = df.dropna(subset=["Empresa", "Planta"], how="all")

        columnas_vacias = [c for c in df.columns
                           if c.startswith("Unnamed") and df[c].isna().all()]
        df = df.drop(columns=columnas_vacias)

        tablas.append(df)
        print(f"{archivo}: {df.shape[0]} filas")

    return pd.concat(tablas, ignore_index=True)

def unir_facturacion(carpeta):
    tablas = []

    for archivo in sorted(os.listdir(carpeta)):
        if not archivo.startswith("factu-"):
            continue

        anio = archivo.replace("factu-", "").replace(".csv", "")
        df = leer_csv(os.path.join(carpeta, archivo), encabezado=None)

        df = df.iloc[:, :4]
        df.columns = ["Mes", "Clientes", "Energia_kWh", "Facturado"]

        es_titulo = df["Clientes"].str.strip().str.upper() == "CLIENTES"
        df["Empresa"] = df["Mes"].where(es_titulo).str.split().str[0]
        df["Empresa"] = df["Empresa"].ffill()

        df = df[~es_titulo]
        df = df.dropna(subset=["Clientes"])

        df["Mes"] = df["Mes"].str.strip().str.lower()
        df = df[df["Mes"] != "total"]
        df["Anio"] = anio

        tablas.append(df)
        print(f"{archivo}: {df.shape[0]} filas")

    return pd.concat(tablas, ignore_index=True)

generacion = unir_generacion(CARPETA)

meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio",
         "agosto", "septiembre", "octubre", "noviembre", "diciembre"]

generacion = generacion.melt(
    id_vars=["Empresa", "Planta", "Anio"],
    value_vars=meses,
    var_name="Mes",
    value_name="Energia_MWh",
)

#Convertir la energía a número
generacion["Energia_MWh"] = generacion["Energia_MWh"].str.replace(",", "").str.strip()
generacion["Energia_MWh"] = pd.to_numeric(generacion["Energia_MWh"])

#Eliminar los meses sin dato
vacios = generacion["Energia_MWh"].isna().sum()
generacion = generacion.dropna(subset=["Energia_MWh"])

#Año a número entero
generacion["Anio"] = generacion["Anio"].astype(int)

# Espacios simples en los nombres
for col in ["Empresa", "Planta"]:
    generacion[col] = generacion[col].str.split().str.join(" ")

generacion["Empresa"] = generacion["Empresa"].replace(empresas)
generacion["Planta"] = generacion["Planta"].replace(plantas)

"""
# INFORME DE VALIDACIÓN
incidencias = []

def registrar(fuente, detalle):
    incidencias.append({"Fuente": fuente, "Detalle": detalle})


# Validación 1: valores negativos
negativos = generacion[generacion["Energia_MWh"] < 0]

for _, fila in negativos.iterrows():
    registrar("Generación",
              f"{fila['Planta']}, {fila['Mes']} {fila['Anio']}: "
              f"{fila['Energia_MWh']} MWh negativo. Se conserva: puede ser "
              f"consumo de servicios auxiliares de la planta.")


# Validación 2: meses copiados o con diferencia constante
for anio in sorted(generacion["Anio"].unique()):
    datos = generacion[generacion["Anio"] == anio].pivot(
        index="Planta", columns="Mes", values="Energia_MWh")

    for i in range(1, 12):
        mes_anterior = meses[i - 1]
        mes_actual = meses[i]

        if mes_actual not in datos.columns:
            continue

        par = datos[[mes_anterior, mes_actual]].dropna()
        par = par[(par[mes_anterior] != 0) | (par[mes_actual] != 0)]
        if par.empty:
            continue

        diferencias = (par[mes_actual] - par[mes_anterior]).round(2)
        conteo = diferencias.value_counts()
        valor_comun = conteo.index[0]
        cantidad = conteo.iloc[0]

        if cantidad >= len(diferencias) / 2:
            registrar("Generación",
                      f"{mes_actual} {anio}: {cantidad} de {len(diferencias)} plantas "
                      f"tienen la misma diferencia ({valor_comun} MWh) respecto a "
                      f"{mes_anterior}. El mes parece copiado o fabricado. Se conserva.")

# Guardar el informe
informe = pd.DataFrame(incidencias)
informe.to_csv(os.path.join(BASE_DIR, "informe_validacion.csv"),
               index=False, encoding="utf-8-sig")
print(f"\nIncidencias registradas: {len(informe)}")
print(informe.to_string())
"""

# Tabla de plantas
plantas = pd.read_csv(os.path.join(CARPETA, "plantas.csv"), encoding="utf-8-sig")

facturacion = unir_facturacion(CARPETA)

# Convertir a número
for col in ["Clientes", "Energia_kWh", "Facturado"]:
    facturacion[col] = facturacion[col].str.replace(",", "").str.strip()
    facturacion[col] = pd.to_numeric(facturacion[col])

facturacion["Anio"] = facturacion["Anio"].astype(int)

# Detectar las filas que vienen en MWh
precio = facturacion["Facturado"] / facturacion["Energia_kWh"]
en_mwh = precio > 1

print("\nFilas en MWh:", en_mwh.sum())
print(facturacion[en_mwh].groupby(["Empresa", "Anio"]).size())

# Pasarlas a kWh
facturacion.loc[en_mwh, "Energia_kWh"] = facturacion.loc[en_mwh, "Energia_kWh"] * 1000

# Comprobar el precio después de corregir
precio = facturacion["Facturado"] / facturacion["Energia_kWh"]
print("\nPrecio por kWh: mínimo", round(precio.min(), 3), "máximo", round(precio.max(), 3))

facturacion["Precio_kWh"] = facturacion["Facturado"] / facturacion["Energia_kWh"]
print(facturacion[facturacion["Precio_kWh"] < 0.12].to_string())

print(facturacion.shape)
print(facturacion.head(15).to_string())

# GUARDAR EN SQLITE
ruta_bd = os.path.join(BASE_DIR, "energia.db")
conexion = sqlite3.connect(ruta_bd)

facturacion = facturacion.drop(columns=["Precio_kWh"])

generacion.to_sql("generacion", conexion, if_exists="replace", index=False)
plantas.to_sql("plantas", conexion, if_exists="replace", index=False)
facturacion.to_sql("facturacion", conexion, if_exists="replace", index=False)

# Comprobar lo guardado
for tabla in ["generacion", "plantas", "facturacion"]:
    filas = pd.read_sql(f"SELECT COUNT(*) AS filas FROM {tabla}", conexion)
    print(f"{tabla}: {filas['filas'][0]} filas")

conexion.close()
