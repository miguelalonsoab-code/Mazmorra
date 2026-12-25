"""Extrae los datos del juego .bat a js/datos.js para la version PWA.

Uso:  python extraer_datos.py RUTA/mazmorra_rpg_vX.bat  [salida.js]

El .bat sigue siendo la fuente de verdad del balance: si cambias un numero alli
(por ejemplo cfg_precio_pocion o attr_Mago), vuelves a correr este script y la
PWA queda igual. Solo lee lineas `set "nombre=valor"`, los bloques de cada clase,
los datos de cada piso, los sprites ASCII, el lore (::#) y las paginas del Diario.
"""
import json
import re
import sys

PREFIJOS = ("cfg_", "attr_", "base6_", "itm_", "itmd_", "itmcd_", "rec_", "encn_", "encs_",
            "encl_", "frag_txt_", "corona_txt_", "nellf_", "nellp_", "compa_nom_", "spr_",
            "pagt_", "bes_", "comp_", "runa_fija_", "runa_plana_", "lista_obj_", "accl_", "accn_", "accv_", "tal_", "alma_")
CLASES = ["Guerrero", "Mago", "Picaro", "Paladin", "Berserker", "Alquimista", "Nigromante",
          "Cazadora", "Runista", "Cantor"]
SET_RE = re.compile(r'^\s*set "([A-Za-z0-9_]+)=(.*)"\s*$')


def limpiar(v):
    return v.replace("%%", "%")


def numero(v):
    return int(v) if re.fullmatch(r"-?\d+", v) else v


def main(ruta, salida):
    texto = open(ruta, encoding="latin-1").read().replace("\r", "")
    lineas = texto.split("\n")

    # 1. Tablas globales [solo lineas sin sangria, como las escribe el juego]
    tablas = {}
    for l in lineas:
        if l.startswith("set "):
            m = SET_RE.match(l)
            if m and m.group(1).startswith(PREFIJOS):
                tablas[m.group(1)] = numero(limpiar(m.group(2)))

    # 2. Bloques de clase :set_<clase> hasta "goto elegir_dificultad"
    clases = {}
    for c in CLASES:
        i = lineas.index(f":set_{c.lower()}")
        datos = {}
        for l in lineas[i + 1:]:
            if l.startswith("goto "):
                break
            m = SET_RE.match(l)
            if m:
                datos[m.group(1)] = numero(limpiar(m.group(2)))
        clases[c] = datos

    # 3. Datos de cada piso: bloques "if %piso_dat%==N (" ... ")" dentro de :datos_piso
    pisos = {}
    i = lineas.index(":datos_piso")
    actual = None
    for l in lineas[i + 1:]:
        m = re.match(r"if %piso_dat%==(\d) \($", l)
        if m:
            actual = int(m.group(1))
            pisos[actual] = {}
            continue
        if actual and l.strip() == ")":
            actual = None
            continue
        if l.startswith("if %piso% LEQ 5"):
            break
        if actual:
            m = SET_RE.match(l)
            if m:
                pisos[actual][m.group(1)] = numero(limpiar(m.group(2)))

    # 4. Lore de objetos y bestiario [lineas ::#CLAVE#N|T|F#texto]
    lore = {}
    for l in lineas:
        if l.startswith("::#"):
            _, clave, tipo, txt = l.split("#", 3)
            e = lore.setdefault(clave, {"nombre": "", "texto": [], "fuente": ""})
            if tipo == "N":
                e["nombre"] = txt
            elif tipo == "T":
                e["texto"].append(txt)
            elif tipo == "F":
                e["fuente"] = txt

    # 5. Paginas de las Cronicas [:pagina_N -> sus echo]
    paginas = {}
    for n in range(1, 16):
        if f":pagina_{n}" not in lineas:
            continue
        i = lineas.index(f":pagina_{n}")
        txt = []
        for l in lineas[i + 1:]:
            if l.startswith("exit /b"):
                break
            if l.startswith("echo "):
                txt.append(l[5:].strip())
        paginas[n] = " ".join(txt)

    version = re.search(r"RPG Tactico (v[\d.]+)", texto)
    datos = {
        "version_bat": version.group(1) if version else "?",
        "tablas": tablas,
        "clases": clases,
        "pisos": pisos,
        "lore": lore,
        "paginas": paginas,
    }
    with open(salida, "w", encoding="utf-8") as f:
        f.write("// Generado por herramientas/extraer_datos.py desde el juego .bat. No editar a mano.\n")
        f.write("window.MD_DATOS = ")
        json.dump(datos, f, ensure_ascii=False, indent=1)
        f.write(";\n")
    print(f"OK {datos['version_bat']}: {len(tablas)} valores, {len(clases)} clases, "
          f"{len(pisos)} pisos, {len(lore)} entradas de lore, {len(paginas)} paginas -> {salida}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "js/datos.js")
