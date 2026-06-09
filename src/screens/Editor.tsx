import { useRef, useState, useEffect } from "react";
import { Shape } from "../lib/shapes/shape";
import { Rect } from "../lib/shapes/Rect";
import { RasterRenderer }
from "../lib/math/raster/RasterRenderer";
import { motion } from "framer-motion";
import { useNavigate, useParams } from "react-router-dom";
import { Oval }
from "../lib/shapes/Oval";
import { Triangle }
from "../lib/shapes/Triangle";
import { Line }
from "../lib/shapes/Line";
import { QuadraticBezier }
from "../lib/shapes/QuadraticBezier";
import { CubicBezier }
from "../lib/shapes/CubicBezier";
import { PathBezier }
from "../lib/shapes/PathBezier";
import {

  saveProjectShapes,
  loadProjectShapes
}
from "../lib/projectStorage";

import {
  shapeFromJSON
}
from "../lib/shapeFromJSON";

export default function Editor() {
  const { id } = useParams();

  const navigate = useNavigate();

  const projects = JSON.parse(
    localStorage.getItem("projects") || "[]"
  );

  const project = projects.find(
    (p: any) => p.id === Number(id)
  );

  const canvasRef =
  useRef<HTMLCanvasElement>(null);

const [shapes, setShapes] =
  useState<Shape[]>([]);

const [
  selectedShape,
  setSelectedShape
] = useState<Shape | null>(
  null
);

const [
  rotating,
  setRotating
] = useState(false);

const [dragging, setDragging] =
  useState(false);

const [
  resizing,
  setResizing
] = useState(false);

const [
  activeHandle,
  setActiveHandle
] = useState<number | null>(
  null
);

const [
  activeControlPoint,
  setActiveControlPoint
] = useState<number | null>(
  null
);

const dragOffset =
  useRef({
    x: 0,
    y: 0
  });

  const addRect = () => {

  const rect =
    new Rect(
      120,
      80
    );

  rect.transform.x = 300;
  rect.transform.y = 200;

  setShapes(prev => [
    ...prev,
    rect
  ]);
};

const addPathBezier = () => {

  const path =
    new PathBezier(
      [
        {
          x: -80,
          y: 40
        },
        {
          x: -20,
          y: -60
        },
        {
          x: 60,
          y: 20
        },
        {
          x: 120,
          y: -40
        }
      ]
    );

  path.transform.x = 250;
  path.transform.y = 200;

  setShapes(prev => [
    ...prev,
    path
  ]);
};

const addCubicBezier = () => {

  const curve =
    new CubicBezier(

      -100,
      50,

      -50,
      -80,

      50,
      -80,

      100,
      50

    );

  curve.transform.x = 300;
  curve.transform.y = 200;

  setShapes(prev => [
    ...prev,
    curve
  ]);
};

const addQuadraticBezier = () => {

  const curve =
    new QuadraticBezier(

      -80,
      50,

      0,
      -80,

      80,
      50

    );

  curve.transform.x = 300;
  curve.transform.y = 200;

  setShapes(prev => [
    ...prev,
    curve
  ]);
};

const addTriangle = () => {

  const triangle =
    new Triangle(
      -50,
      50,

      50,
      50,

      0,
      -50
    );

  triangle.transform.x = 300;
  triangle.transform.y = 200;

  setShapes(prev => [
    ...prev,
    triangle
  ]);
};

const addLine = () => {

  const line =
    new Line(
      -60,
      0,

      60,
      0
    );

  line.transform.x = 300;
  line.transform.y = 200;

  setShapes(prev => [
    ...prev,
    line
  ]);
};

const addOval = () => {

  const oval =
    new Oval(
      60,
      40
    );

  oval.transform.x = 200;
  oval.transform.y = 150;

  setShapes(prev => [
    ...prev,
    oval
  ]);
};

const handleCanvasClick = (
  e: React.MouseEvent<HTMLCanvasElement>
) => {


  const canvas =
    canvasRef.current;

  if (!canvas) {
    return;
  }

  const rect =
    canvas.getBoundingClientRect();

const scaleX =
  canvas.width /
  rect.width;

const scaleY =
  canvas.height /
  rect.height;

const x =
  (e.clientX - rect.left) *
  scaleX;

const y =
  (e.clientY - rect.top) *
  scaleY;

  for (
    let i = shapes.length - 1;
    i >= 0;
    i--
  ) {

    if (
      shapes[i].hitTest(
        x,
        y
      )
    ) {

      setSelectedShape(
        shapes[i]
      );

      return;
    }
  }

  setSelectedShape(null);
};

const findHandle = (
  x: number,
  y: number
) => {

  if (!selectedShape) {
    return null;
  }

  const b =
    selectedShape.getBounds();

  const handles = [
    {
      x: b.minX,
      y: b.minY
    },
    {
      x: b.maxX,
      y: b.minY
    },
    {
      x: b.maxX,
      y: b.maxY
    },
    {
      x: b.minX,
      y: b.maxY
    }
  ];

  for (
    let i = 0;
    i < handles.length;
    i++
  ) {

    const dist =
      Math.hypot(
        x - handles[i].x,
        y - handles[i].y
      );

    if (dist < 10) {
      return i;
    }
  }

  return null;
};

const isRotateHandleHit = (
  x: number,
  y: number
) => {

  if (!selectedShape) {
    return false;
  }

  const b =
    selectedShape.getBounds();

  const rotateHandle = {
    x:
      (b.minX + b.maxX) / 2,

    y:
      b.minY - 30
  };

  return (
    Math.hypot(
      x - rotateHandle.x,
      y - rotateHandle.y
    ) < 10
  );
};

const handleMouseDown = (
  e: React.MouseEvent<HTMLCanvasElement>
) => {

  const canvas =
    canvasRef.current;

  if (
    !canvas ||
    !selectedShape
  ) {
    return;
  }

  const rect =
    canvas.getBoundingClientRect();

  const scaleX =
    canvas.width /
    rect.width;

  const scaleY =
    canvas.height /
    rect.height;

  const x =
    (e.clientX - rect.left) *
    scaleX;

  const y =
    (e.clientY - rect.top) *
    scaleY;
  if (
  isRotateHandleHit(
    x,
    y
  )
) {

  setRotating(true);

  return;
}

if (
selectedShape instanceof
QuadraticBezier ||

selectedShape instanceof
CubicBezier ||

selectedShape instanceof
PathBezier
) {

  const points =
    selectedShape.getControlPoints();

  for (
    let i = 0;
    i < points.length;
    i++
  ) {

    const p =
      selectedShape.transformPointToDevice(
        points[i].x,
        points[i].y
      );

    const dist =
      Math.hypot(
        x - p.x,
        y - p.y
      );

if (dist < 10) {

  setDragging(false);

  setRotating(false);

  setResizing(false);

  setActiveControlPoint(
    i
  );

  return;
}
  }
}

const handle =
  findHandle(
    x,
    y
  );

if (
  handle !== null
) {

  setDragging(false);

  setRotating(false);

  setActiveHandle(
    handle
  );

  setResizing(true);

  return;
}

  if (
    selectedShape.hitTest(
      x,
      y
    )
  ) {

    dragOffset.current = {
      x:
        x -
        selectedShape.transform.x,

      y:
        y -
        selectedShape.transform.y
    };

    setDragging(true);
 
  }

};


const handleMouseMove = (
  e: React.MouseEvent<HTMLCanvasElement>
) => {

if (
  activeControlPoint !== null &&

  (
selectedShape instanceof
QuadraticBezier ||

selectedShape instanceof
CubicBezier ||

selectedShape instanceof
PathBezier
  )
) {

  const canvas =
    canvasRef.current;

  if (!canvas) {
    return;
  }

  const rect =
    canvas.getBoundingClientRect();

  const scaleX =
    canvas.width /
    rect.width;

  const scaleY =
    canvas.height /
    rect.height;

  const x =
    (e.clientX - rect.left) *
    scaleX;

  const y =
    (e.clientY - rect.top) *
    scaleY;

  const local =
    selectedShape.transformPointToLocal(
      x,
      y
    );

  selectedShape.setControlPoint(
    activeControlPoint,
    {
      x: local.x,
      y: local.y
    }
  );

  setShapes([
    ...shapes
  ]);

  return;
}
if (
  rotating &&
  selectedShape
) {

  const canvas =
    canvasRef.current;

  if (!canvas) {
    return;
  }

  const rect =
    canvas.getBoundingClientRect();

  const scaleX =
    canvas.width /
    rect.width;

  const scaleY =
    canvas.height /
    rect.height;

  const x =
    (e.clientX - rect.left) *
    scaleX;

  const y =
    (e.clientY - rect.top) *
    scaleY;

  const center =
    selectedShape.getCenter();

  selectedShape.transform.rotation =
    Math.atan2(
      y - center.y,
      x - center.x
    );

  setShapes([
    ...shapes
  ]);

  return;
}

if (
  resizing &&
  selectedShape &&
  activeHandle !== null
) {

  const canvas =
    canvasRef.current;

  if (!canvas) {
    return;
  }

  const rect =
    canvas.getBoundingClientRect();

  const scaleX =
    canvas.width /
    rect.width;

  const scaleY =
    canvas.height /
    rect.height;

  const x =
    (e.clientX - rect.left) *
    scaleX;

  const y =
    (e.clientY - rect.top) *
    scaleY;

  const b =
    selectedShape.getBounds();

if (activeHandle === 0) {

  selectedShape.setBounds(
    x,
    y,
    b.maxX,
    b.maxY
  );

} else if (
  activeHandle === 1
) {

  selectedShape.setBounds(
    b.minX,
    y,
    x,
    b.maxY
  );

} else if (
  activeHandle === 2
) {

  selectedShape.setBounds(
    b.minX,
    b.minY,
    x,
    y
  );

} else if (
  activeHandle === 3
) {

  selectedShape.setBounds(
    x,
    b.minY,
    b.maxX,
    y
  );

}

  setShapes([
    ...shapes
  ]);

  return;
}

if (
  !dragging ||
  !selectedShape
) {
  return;
}

  const canvas =
    canvasRef.current;

  if (!canvas) {
    return;
  }

  const rect =
    canvas.getBoundingClientRect();

  const scaleX =
    canvas.width /
    rect.width;

  const scaleY =
    canvas.height /
    rect.height;

  const x =
    (e.clientX - rect.left) *
    scaleX;

  const y =
    (e.clientY - rect.top) *
    scaleY;

selectedShape!.transform.x =
  x -
  dragOffset.current.x;

selectedShape!.transform.y =
  y -
  dragOffset.current.y;

  setShapes([
    ...shapes
  ]);
};

const handleMouseUp = () => {

  setDragging(false);

  setRotating(false);

  setResizing(false);

  setActiveHandle(null);

  setActiveControlPoint(null);
};

const saveProject = async () => {

  try {

    await saveProjectShapes(
      Number(id),
      shapes
    );

    alert(
      "Проект сохранён"
    );

  } catch (err) {

    console.error(err);

    alert(
      "ОШИБКА:\n" +
      String(err)
    );

  }

};
  const moveLayerUp = () => {

  if (!selectedShape) {
    return;
  }

  const index =
    shapes.findIndex(
      shape =>
        shape.id ===
        selectedShape.id
    );

  if (
    index === -1 ||
    index === shapes.length - 1
  ) {
    return;
  }

  const newShapes =
    [...shapes];

  [
    newShapes[index],
    newShapes[index + 1]
  ] = [
    newShapes[index + 1],
    newShapes[index]
  ];

  setShapes(newShapes);
};

const moveLayerDown = () => {

  if (!selectedShape) {
    return;
  }

  const index =
    shapes.findIndex(
      shape =>
        shape.id ===
        selectedShape.id
    );

  if (
    index <= 0
  ) {
    return;
  }

  const newShapes =
    [...shapes];

  [
    newShapes[index],
    newShapes[index - 1]
  ] = [
    newShapes[index - 1],
    newShapes[index]
  ];

  setShapes(newShapes);
};


  const deleteSelected = () => {

  if (!selectedShape) {
    return;
  }

  setShapes(
    shapes.filter(
      shape =>
        shape.id !==
        selectedShape.id
    )
  );

  setSelectedShape(
    null
  );
};
useEffect(() => {

  async function loadProject() {

    const loaded =
      await loadProjectShapes(
        Number(id)
      );

    const restored =
      loaded
        .map(shapeFromJSON)
        .filter(Boolean);

    setShapes(
      restored as Shape[]
    );

  }

  loadProject();

}, [id]);

useEffect(() => {

  const canvas =
    canvasRef.current;

  if (!canvas) {
    return;
  }

  const renderer =
    new RasterRenderer(
      canvas
    );

  renderer.beginFrame();

  for (
    const shape of shapes
  ) {
    shape.drawRaster(
      renderer
    );
  }

  if (selectedShape) {

if (
selectedShape instanceof
QuadraticBezier ||

selectedShape instanceof
CubicBezier ||

selectedShape instanceof
PathBezier
) {

  const points =
    selectedShape.getControlPoints();

  for (
    const pt of points
  ) {

    const p =
      selectedShape.transformPointToDevice(
        pt.x,
        pt.y
      );
  

    renderer.fillPolygon(
      [
        {
          x: p.x - 5,
          y: p.y - 5
        },
        {
          x: p.x + 5,
          y: p.y - 5
        },
        {
          x: p.x + 5,
          y: p.y + 5
        },
        {
          x: p.x - 5,
          y: p.y + 5
        }
      ],
      {
        r: 0,
        g: 0,
        b: 255,
        a: 255
      }
    );
  }

}

  const b =
    selectedShape.getBounds();

  renderer.strokePolygon(
    [
      {
        x: b.minX,
        y: b.minY
      },
      {
        x: b.maxX,
        y: b.minY
      },
      {
        x: b.maxX,
        y: b.maxY
      },
      {
        x: b.minX,
        y: b.maxY
      }
    ],
    {
      r: 255,
      g: 0,
      b: 0,
      a: 255
    },
    2
  );
const handles = [
  {
    x: b.minX,
    y: b.minY
  },
  {
    x: b.maxX,
    y: b.minY
  },
  {
    x: b.maxX,
    y: b.maxY
  },
  {
    x: b.minX,
    y: b.maxY
  }
];

for (
  const h of handles
) {

  renderer.fillPolygon(
    [
      {
        x: h.x - 4,
        y: h.y - 4
      },
      {
        x: h.x + 4,
        y: h.y - 4
      },
      {
        x: h.x + 4,
        y: h.y + 4
      },
      {
        x: h.x - 4,
        y: h.y + 4
      }
    ],
    {
      r: 255,
      g: 0,
      b: 0,
      a: 255
    }
  );

}

const rotateHandle = {
  x: (b.minX + b.maxX) / 2,
  y: b.minY - 30
};

renderer.fillPolygon(
  [
    {
      x: rotateHandle.x - 5,
      y: rotateHandle.y - 5
    },
    {
      x: rotateHandle.x + 5,
      y: rotateHandle.y - 5
    },
    {
      x: rotateHandle.x + 5,
      y: rotateHandle.y + 5
    },
    {
      x: rotateHandle.x - 5,
      y: rotateHandle.y + 5
    }
  ],
  {
    r: 0,
    g: 255,
    b: 0,
    a: 255
  }
);


}
  renderer.commit();

  return () => {
    renderer.dispose();
  };

}, [
  shapes,
  selectedShape,
  dragging
]);
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column"
      }}
    >
      <header
        style={{
          height: "60px",
          borderBottom: "1px solid gray",
          display: "flex",
          alignItems: "center",
          padding: "0 20px",
          gap: "20px"
        }}
      >
        <button
          onClick={() => navigate(-1)}
          style={{
            padding: "8px",
            cursor: "pointer"
          }}
        >
          Назад
        </button>

        <h2>
          {project
            ? `Редактирование: ${project.name}`
            : `Редактирование проекта №${id}`}
        </h2>

        <button
          onClick={saveProject}
          style={{
            marginLeft: "auto",
            padding: "8px",
            cursor: "pointer"
          }}
        >
          Сохранить
        </button>
        
      </header>

      <div
        style={{
          display: "flex",
          flex: 1
        }}
      >
        <aside
          style={{
            width: "80px",
            borderRight: "1px solid gray",
            padding: "10px"
          }}
        >
          <p>Выбор</p>
          <button
  onClick={addRect}
>
  Квадрат
</button>

<button
  onClick={addPathBezier}
>
  PathBezier
</button>
<button
  onClick={addTriangle}
>
  Треугольник
</button>

<button
  onClick={addLine}
>
  Линия
</button>
<button
  onClick={
    addQuadraticBezier
  }
>
  Квадр. Безье
</button>
<button
  onClick={addCubicBezier}
>
  Кубич. Безье
</button>

<button

  onClick={addOval}
>
  Овал
</button>
        </aside>

        <main
          style={{
            flex: 1,
            background: "#e2e8f0",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }}
        >
<canvas
  ref={canvasRef}
  onClick={handleCanvasClick}
  onMouseDown={handleMouseDown}
  onMouseMove={handleMouseMove}
  onMouseUp={handleMouseUp}
  style={{
    width: "600px",
    height: "400px",
    background: "white",
    boxShadow:
      "0 0 10px rgba(0,0,0,0.3)"
  }}
/>
        </main>

        <aside
          style={{
            width: "220px",
            borderLeft: "1px solid gray",
            padding: "10px"
          }}
        >
          <h3>Свойства</h3>
{selectedShape && (
  <button
    onClick={deleteSelected}
  >
    Удалить фигуру
  </button>
)}

<h3>Слои</h3>

{shapes.map(shape => (

  <div
    key={shape.id}
    onClick={() =>
      setSelectedShape(shape)
    }
    style={{
      padding: "5px",
      marginBottom: "5px",
      cursor: "pointer",
      border:
        selectedShape?.id ===
        shape.id
          ? "2px solid red"
          : "1px solid gray"
    }}
  >
    {shape.constructor.name}
    #{shape.id}
  </div>

))}

<button
  onClick={moveLayerUp}
>
  ↑ Выше
</button>

<button
  onClick={moveLayerDown}
>
  ↓ Ниже
</button>


        </aside>
      </div>
    </motion.div>
  );
}