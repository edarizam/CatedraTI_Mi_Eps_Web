import process from "node:process";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import openapiTS, { astToString } from "openapi-typescript";

const URL_OPENAPI_BACK = "https://raw.githubusercontent.com/edarizam/CatedraTI_Mi_Eps_Api/main/openapi.json";
const SALIDA = "src/lib/api-types.ts";

async function leerOpenapi() {
  const origenRuta = process.env.OPENAPI_PATH?.trim();
  if (origenRuta) {
    const origen = path.resolve(origenRuta);
    try {
      return { origen, etiqueta: path.relative(process.cwd(), origen), texto: await readFile(origen, "utf8") };
    } catch {
      console.error(`gen:api: no se pudo leer openapi.json en ${origen}`);
      process.exit(1);
    }
  }

  const origen = URL_OPENAPI_BACK;
  let respuesta;
  try {
    respuesta = await fetch(origen, { signal: AbortSignal.timeout(15000) });
  } catch (error) {
    const mensaje = error instanceof Error ? error.message : String(error);
    console.error(`gen:api: no se pudo descargar openapi.json de ${origen} (${mensaje})`);
    process.exit(1);
  }
  if (!respuesta.ok) {
    console.error(`gen:api: no se pudo descargar openapi.json de ${origen} (HTTP ${respuesta.status})`);
    process.exit(1);
  }
  return { origen, etiqueta: origen, texto: await respuesta.text() };
}

const { origen, etiqueta, texto } = await leerOpenapi();

let esquema;
try {
  esquema = JSON.parse(texto);
} catch {
  console.error(`gen:api: ${origen} no es un JSON válido`);
  process.exit(1);
}

const ast = await openapiTS(esquema);
const contenido = `// Generado por pnpm gen:api desde ${etiqueta}. No editar a mano.\n` + astToString(ast);
await writeFile(SALIDA, contenido, "utf8");
console.log(`gen:api: escrito ${SALIDA} desde ${origen}`);
