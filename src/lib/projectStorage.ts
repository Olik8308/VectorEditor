import { Shape } from "./shapes/shape";

import * as fs from "@tauri-apps/plugin-fs";

import {
  writeTextFile,
  readTextFile,
  mkdir,
  BaseDirectory
} from "@tauri-apps/plugin-fs";

export async function testFileSave() {

  const exists =
    await fs.exists(
      "VectorEngine",
      {
        baseDir:
          fs.BaseDirectory.Document
      }
    );

  if (!exists) {

    await fs.mkdir(
      "VectorEngine",
      {
        baseDir:
          fs.BaseDirectory.Document
      }
    );

  }

}

export async function saveProjectShapes(
  projectId: number,
  shapes: Shape[]
) {

  await mkdir(
    "VectorEngine/projects",
    {
      baseDir:
        BaseDirectory.Document,
      recursive: true
    }
  );

  await writeTextFile(
    `VectorEngine/projects/project-${projectId}.json`,
    JSON.stringify(
      shapes.map(shape =>
        shape.toJSON()
      ),
      null,
      2
    ),
    {
      baseDir:
        BaseDirectory.Document
    }
  );

}

export async function loadProjectShapes(
  projectId: number
) {

  try {

    const data =
      await readTextFile(
        `VectorEngine/projects/project-${projectId}.json`,
        {
          baseDir:
            BaseDirectory.Document
        }
      );

    return JSON.parse(data);

  } catch {

    return [];

  }

}