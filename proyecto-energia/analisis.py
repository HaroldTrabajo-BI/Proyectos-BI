import os
import sqlite3
import pandas as pd

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
conexion = sqlite3.connect(os.path.join(BASE_DIR, "energia.db"))

consulta_renovable = """
SELECT g.Anio,
       ROUND(SUM(CASE WHEN p.Renovable = 'Sí' THEN g.Energia_MWh ELSE 0 END), 0) AS Renovable_MWh,
       ROUND(SUM(CASE WHEN p.Renovable = 'No' THEN g.Energia_MWh ELSE 0 END), 0) AS Termica_MWh,
       ROUND(SUM(CASE WHEN p.Renovable = 'Sin clasificar' THEN g.Energia_MWh ELSE 0 END), 0) AS Sin_clasificar_MWh,
       ROUND(SUM(g.Energia_MWh), 0) AS Total_MWh
FROM generacion AS g
JOIN plantas AS p ON p.Planta = g.Planta
GROUP BY g.Anio
ORDER BY g.Anio;
"""

renovable = pd.read_sql(consulta_renovable, conexion)

renovable["Pct_renovable_total"] = (renovable["Renovable_MWh"] / renovable["Total_MWh"] * 100).round(1)
renovable["Pct_renovable_clasificado"] = (
    renovable["Renovable_MWh"]
    / (renovable["Renovable_MWh"] + renovable["Termica_MWh"]) * 100
).round(1)

print(renovable.to_string())

consulta = """
SELECT g.Anio,
       p.Tipo_Fuente,
       ROUND(SUM(g.Energia_MWh), 0) AS Generacion_MWh
FROM generacion AS g
JOIN plantas AS p ON p.Planta = g.Planta
GROUP BY g.Anio, p.Tipo_Fuente
ORDER BY g.Anio, Generacion_MWh DESC;
"""

resultado = pd.read_sql(consulta, conexion)
print(resultado.to_string())

consulta_plantas = """
SELECT g.Planta,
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
LIMIT 10;
"""

top_plantas = pd.read_sql(consulta_plantas, conexion)
print(top_plantas.to_string())

consulta_distribuidoras = """
SELECT Empresa,
       Anio,
       COUNT(*) AS Meses,
       ROUND(AVG(Clientes), 0) AS Clientes_promedio,
       ROUND(SUM(Energia_kWh) / 1000000, 1) AS Energia_GWh,
       ROUND(SUM(Energia_kWh) / SUM(Clientes), 0) AS Consumo_kWh_cliente_mes
FROM facturacion
GROUP BY Empresa, Anio
ORDER BY Empresa, Anio;
"""

distribuidoras = pd.read_sql(consulta_distribuidoras, conexion)
print(distribuidoras.to_string())

consulta_precio = """
SELECT Empresa,
       Anio,
       ROUND(SUM(Facturado) / 1000000, 1) AS Facturado_millones,
       ROUND(SUM(Energia_kWh) / 1000000, 1) AS Energia_GWh,
       ROUND(SUM(Facturado) / SUM(Energia_kWh), 3) AS Precio_kWh
FROM facturacion
GROUP BY Empresa, Anio
ORDER BY Empresa, Anio;
"""

precio = pd.read_sql(consulta_precio, conexion)
print(precio.to_string())

conexion.close()
