import pathlib, re
p = pathlib.Path('index.js')
t = p.read_text()
# 1. Borramos todos los mensajes de error que quedaron adentro del loop (el spam)
t = re.sub(r"\nif \(!encontrado\).*?\{ quoted: m \}\) \}", "", t, flags=re.DOTALL)
# 2. Buscamos donde termina el for de plugins y lo ponemos AFUERA
# El for termina con el primer "}\n" despues del catch
if "if (!encontrado)" not in t:
    # Insertamos despues del cierre del for - buscamos el patron del catch
    viejo = "} catch(e) { console.log('❌ ERROR EN', f, e); } } }"
    nuevo = "} catch(e) { console.log('❌ ERROR EN', f, e); } } } }\nif (!encontrado) { await sock.sendMessage(jid, { text: `-------------------\nLo siento, ese comando *.${cmd}* no existe.\nQuizas lo escribiste mal, proba con *.menu*\n-------------------\n\n> ꨄ︎ 𝓐𝓻𝓲𝓮𝓵𝓬𝓲𝓽𝓸 ꨄ︎` }, { quoted: m }) }"
    if viejo in t:
        t = t.replace(viejo, nuevo)
        print("ARREGLADO")
    else:
        print("NO ENCONTRE EL CIERRE, MANDA CAPTURA DE sed -n '58,75p' index.js")
        # guardamos sin el mensaje para no dejar spam
        p.write_text(t)
        raise SystemExit
p.write_text(t)
print("LISTO")
