"use client"

import type React from "react"
import { useRef, useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Undo, Redo } from "lucide-react"

const colors = [
  "#000000",
  "#808080",
  "#800000",
  "#808000",
  "#008000",
  "#008080",
  "#000080",
  "#800080",
  "#808040",
  "#004040",
  "#0080FF",
  "#004080",
  "#8000FF",
  "#804000",
  "#FFFFFF",
  "#C0C0C0",
  "#FF0000",
  "#FFFF00",
  "#00FF00",
  "#00FFFF",
  "#0000FF",
  "#FF00FF",
  "#FFFF80",
  "#00FF80",
  "#80FFFF",
  "#8080FF",
  "#FF0080",
  "#FF8040",
]

// Tool icon components
const PencilIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M12 2l2 2-8 8-4 1 1-4 8-8z" />
    <path d="M10 4l2 2" />
  </svg>
)

const BrushIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M3 12c0-1 1-2 2-2s2 1 2 2-1 2-2 2-2-1-2-2z" />
    <path d="M7 10l6-6 2 2-6 6" />
  </svg>
)

const EraserIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <rect x="2" y="6" width="8" height="6" rx="1" />
    <path d="M6 2l4 4-2 2-4-4z" />
  </svg>
)

const FillIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M8 2v4l-2-2z" />
    <path d="M8 6v8" />
    <circle cx="8" cy="14" r="1" fill="currentColor" />
    <path d="M2 8h12" />
  </svg>
)

const LineIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <line x1="2" y1="14" x2="14" y2="2" />
  </svg>
)

const RectangleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <rect x="3" y="4" width="10" height="8" />
  </svg>
)

const CircleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <circle cx="8" cy="8" r="5" />
  </svg>
)

const TextIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <path d="M4 2h8M8 2v12M6 14h4" />
  </svg>
)

const SelectIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1">
    <rect x="2" y="2" width="12" height="12" strokeDasharray="2,2" />
  </svg>
)

const tools = [
  { id: "select", name: "Select", icon: SelectIcon },
  { id: "pencil", name: "Pencil", icon: PencilIcon },
  { id: "brush", name: "Brush", icon: BrushIcon },
  { id: "eraser", name: "Eraser", icon: EraserIcon },
  { id: "fill", name: "Fill", icon: FillIcon },
  { id: "line", name: "Line", icon: LineIcon },
  { id: "rectangle", name: "Rectangle", icon: RectangleIcon },
  { id: "circle", name: "Circle", icon: CircleIcon },
  { id: "text", name: "Text", icon: TextIcon },
]

// Flood fill algorithm
function floodFill(
  imageData: ImageData,
  x: number,
  y: number,
  newColor: { r: number; g: number; b: number; a: number },
  tolerance = 0,
) {
  const { data, width, height } = imageData
  const stack = [{ x: Math.floor(x), y: Math.floor(y) }]
  const visited = new Set<string>()

  // Get the color at the starting point
  const startIndex = (Math.floor(y) * width + Math.floor(x)) * 4
  const startColor = {
    r: data[startIndex],
    g: data[startIndex + 1],
    b: data[startIndex + 2],
    a: data[startIndex + 3],
  }

  // If the start color is the same as new color, return
  if (
    startColor.r === newColor.r &&
    startColor.g === newColor.g &&
    startColor.b === newColor.b &&
    startColor.a === newColor.a
  ) {
    return imageData
  }

  function colorMatch(r: number, g: number, b: number, a: number): boolean {
    return (
      Math.abs(r - startColor.r) <= tolerance &&
      Math.abs(g - startColor.g) <= tolerance &&
      Math.abs(b - startColor.b) <= tolerance &&
      Math.abs(a - startColor.a) <= tolerance
    )
  }

  while (stack.length > 0) {
    const { x: currentX, y: currentY } = stack.pop()!
    const key = `${currentX},${currentY}`

    if (currentX < 0 || currentX >= width || currentY < 0 || currentY >= height || visited.has(key)) {
      continue
    }

    const index = (currentY * width + currentX) * 4
    const currentColor = {
      r: data[index],
      g: data[index + 1],
      b: data[index + 2],
      a: data[index + 3],
    }

    if (!colorMatch(currentColor.r, currentColor.g, currentColor.b, currentColor.a)) {
      continue
    }

    visited.add(key)

    // Set the new color
    data[index] = newColor.r
    data[index + 1] = newColor.g
    data[index + 2] = newColor.b
    data[index + 3] = newColor.a

    // Add neighboring pixels to stack
    stack.push({ x: currentX + 1, y: currentY })
    stack.push({ x: currentX - 1, y: currentY })
    stack.push({ x: currentX, y: currentY + 1 })
    stack.push({ x: currentX, y: currentY - 1 })
  }

  return imageData
}

// Convert hex color to RGB
function hexToRgb(hex: string): { r: number; g: number; b: number; a: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? {
        r: Number.parseInt(result[1], 16),
        g: Number.parseInt(result[2], 16),
        b: Number.parseInt(result[3], 16),
        a: 255,
      }
    : { r: 0, g: 0, b: 0, a: 255 }
}

type Point = { x: number; y: number }

// A selected area. `floating` holds its pixels once they have been lifted off
// the canvas (moved, flipped or pasted); they are drawn back on commit.
type Selection = { x: number; y: number; w: number; h: number; floating: HTMLCanvasElement | null }

type DrawMode = "stroke" | "shape" | "select" | "move" | "text"

const ZOOM_LEVELS = [0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8]
const MAX_HISTORY_STATES = 50
const MAX_HISTORY_BYTES = 200 * 1024 * 1024
const TEXT_LINE_HEIGHT = 1.2
const TEXT_FONT = "Arial, Helvetica, sans-serif"

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  return canvas
}

function transformImage(source: HTMLCanvasElement, kind: "flipH" | "flipV" | "rotate") {
  const { width, height } = source
  const result = kind === "rotate" ? createCanvas(height, width) : createCanvas(width, height)
  const context = result.getContext("2d")!
  if (kind === "flipH") context.setTransform(-1, 0, 0, 1, width, 0)
  if (kind === "flipV") context.setTransform(1, 0, 0, -1, 0, height)
  if (kind === "rotate") context.setTransform(0, 1, -1, 0, height, 0)
  context.drawImage(source, 0, 0)
  return result
}

function isTypingTarget(target: EventTarget | null) {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement
}

export default function Component() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const colorInputRef = useRef<HTMLInputElement>(null)

  const [color, setColor] = useState("#000000")
  const [tool, setTool] = useState("brush")
  const [brushSize, setBrushSize] = useState(2)
  const [textSize, setTextSize] = useState(24)
  const [fileName, setFileName] = useState("untitled")
  const [zoom, setZoom] = useState(1)
  const [canvasSize, setCanvasSize] = useState({ width: 0, height: 0 })

  // Window state
  const [isMinimized, setIsMinimized] = useState(false)
  const [isMaximized, setIsMaximized] = useState(false)
  const [windowOffset, setWindowOffset] = useState<Point>({ x: 0, y: 0 })
  const windowDragRef = useRef<Point | null>(null)
  const [dialog, setDialog] = useState<"help" | "about" | "paste" | null>(null)

  // The drawing in progress, the selection and the text box are read inside
  // pointer handlers, so they live in refs with small state mirrors for the UI.
  const gestureRef = useRef<{ mode: DrawMode; start: Point; last: Point; grab: Point } | null>(null)
  const selectionRef = useRef<Selection | null>(null)
  const [selectionState, setSelectionState] = useState<"none" | "selected" | "floating">("none")
  const textRef = useRef<{ x: number; y: number; value: string } | null>(null)
  const [textBox, setTextBox] = useState<{ x: number; y: number; value: string } | null>(null)

  // Images copied inside the app, for when the system clipboard is unavailable
  const clipboardRef = useRef<{ image: HTMLCanvasElement; onSystemClipboard: boolean } | null>(null)

  // Undo/redo history
  const historyRef = useRef<ImageData[]>([])
  const stepRef = useRef(-1)
  const [history, setHistory] = useState({ step: 0, length: 1 })

  const canUndo = history.step > 0 || selectionState === "floating"
  const canRedo = history.step < history.length - 1 && selectionState !== "floating"

  const syncHistory = () => setHistory({ step: stepRef.current, length: historyRef.current.length })

  const getContext = () => canvasRef.current?.getContext("2d", { willReadFrequently: true }) ?? null

  // Setting a canvas's size clears it, so callers must repaint afterwards
  const resizeCanvas = (width: number, height: number) => {
    for (const canvas of [canvasRef.current, previewCanvasRef.current]) {
      if (canvas) {
        canvas.width = width
        canvas.height = height
      }
    }
    setCanvasSize({ width, height })
  }

  const saveState = () => {
    const canvas = canvasRef.current
    const context = getContext()
    if (!canvas || !context) return

    const states = historyRef.current.slice(0, stepRef.current + 1)
    states.push(context.getImageData(0, 0, canvas.width, canvas.height))

    // Drop the oldest states so long sessions and big images don't run out of memory
    let bytes = states.reduce((total, state) => total + state.data.length, 0)
    while (states.length > MAX_HISTORY_STATES || (bytes > MAX_HISTORY_BYTES && states.length > 2)) {
      bytes -= states.shift()!.data.length
    }

    historyRef.current = states
    stepRef.current = states.length - 1
    syncHistory()
  }

  const restoreState = (step: number) => {
    const canvas = canvasRef.current
    const context = getContext()
    const state = historyRef.current[step]
    if (!canvas || !context || !state) return

    if (canvas.width !== state.width || canvas.height !== state.height) {
      resizeCanvas(state.width, state.height)
    }
    context.putImageData(state, 0, 0)
    stepRef.current = step
    syncHistory()
  }

  // Start a blank picture that fills the visible area
  const startBlankPicture = () => {
    const viewport = viewportRef.current
    if (!viewport || viewport.clientWidth === 0) return

    resizeCanvas(Math.max(viewport.clientWidth - 8, 100), Math.max(viewport.clientHeight - 8, 100))
    const context = getContext()
    if (!context) return
    context.fillStyle = "#FFFFFF"
    context.fillRect(0, 0, context.canvas.width, context.canvas.height)
    historyRef.current = []
    stepRef.current = -1
    saveState()
  }

  // ---- Selection ----

  const clearPreview = () => {
    const preview = previewCanvasRef.current
    preview?.getContext("2d")?.clearRect(0, 0, preview.width, preview.height)
  }

  const setSelection = (selection: Selection | null) => {
    selectionRef.current = selection
    setSelectionState(selection ? (selection.floating ? "floating" : "selected") : "none")
    clearPreview()

    const context = previewCanvasRef.current?.getContext("2d")
    if (!selection || !context) return
    if (selection.floating) context.drawImage(selection.floating, selection.x, selection.y)

    // Black and white dashes stay visible on any colour
    context.lineWidth = 1
    for (const [stroke, offset] of [
      ["#FFFFFF", 0],
      ["#000000", 4],
    ] as const) {
      context.strokeStyle = stroke
      context.setLineDash([4, 4])
      context.lineDashOffset = offset
      context.strokeRect(selection.x + 0.5, selection.y + 0.5, selection.w - 1, selection.h - 1)
    }
    context.setLineDash([])
  }

  const copySelectionImage = (selection: Selection) => {
    const image = createCanvas(selection.w, selection.h)
    const source = selection.floating
    if (source) image.getContext("2d")!.drawImage(source, 0, 0)
    else image.getContext("2d")!.drawImage(canvasRef.current!, -selection.x, -selection.y)
    return image
  }

  const eraseArea = ({ x, y, w, h }: Selection) => {
    const context = getContext()
    if (!context) return
    context.fillStyle = "#FFFFFF"
    context.fillRect(x, y, w, h)
  }

  // Lift the selected pixels off the canvas so they can be moved or changed
  const liftSelection = (selection: Selection): Selection => {
    if (selection.floating) return selection
    const floating = copySelectionImage(selection)
    eraseArea(selection)
    return { ...selection, floating }
  }

  const commitSelection = () => {
    const selection = selectionRef.current
    if (!selection) return
    if (selection.floating) {
      getContext()?.drawImage(selection.floating, selection.x, selection.y)
      saveState()
    }
    setSelection(null)
  }

  const deleteSelection = () => {
    const selection = selectionRef.current
    if (!selection) return
    if (!selection.floating) eraseArea(selection)
    saveState()
    setSelection(null)
  }

  const copy = () => {
    const selection = selectionRef.current
    if (!selection) return
    const image = copySelectionImage(selection)
    const entry = { image, onSystemClipboard: false }
    clipboardRef.current = entry

    // Also offer it to other apps where the browser allows it
    try {
      const blob = new Promise<Blob>((resolve, reject) =>
        image.toBlob((result) => (result ? resolve(result) : reject(new Error("Could not create image")))),
      )
      navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]).then(
        () => {
          entry.onSystemClipboard = true
        },
        () => {},
      )
    } catch {
      // Not supported here: Paste still works inside the app
    }
  }

  const cut = () => {
    copy()
    deleteSelection()
  }

  const pasteImage = (image: HTMLCanvasElement) => {
    commitText()
    commitSelection()
    const canvas = canvasRef.current
    const viewport = viewportRef.current
    const context = getContext()
    if (!canvas || !viewport || !context) return

    // Make room if the pasted image is bigger than the picture
    if (image.width > canvas.width || image.height > canvas.height) {
      const current = context.getImageData(0, 0, canvas.width, canvas.height)
      resizeCanvas(Math.max(image.width, canvas.width), Math.max(image.height, canvas.height))
      context.fillStyle = "#FFFFFF"
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.putImageData(current, 0, 0)
    }

    // Place it at the top left of the part of the picture being viewed
    const x = Math.min(Math.round(viewport.scrollLeft / zoom), canvas.width - image.width)
    const y = Math.min(Math.round(viewport.scrollTop / zoom), canvas.height - image.height)
    setTool("select")
    setSelection({ x, y, w: image.width, h: image.height, floating: image })
  }

  const pasteBlob = async (blob: Blob) => {
    const bitmap = await createImageBitmap(blob)
    const image = createCanvas(bitmap.width, bitmap.height)
    image.getContext("2d")!.drawImage(bitmap, 0, 0)
    pasteImage(image)
  }

  // `blob` is an image from the system clipboard, if there is one
  const paste = async (blob: Blob | null) => {
    const own = clipboardRef.current
    if (own && (!own.onSystemClipboard || !blob)) pasteImage(own.image)
    else if (blob) await pasteBlob(blob).catch(() => setDialog("paste"))
    else setDialog("paste")
  }

  const pasteFromMenu = async () => {
    let blob: Blob | null = null
    if (!clipboardRef.current || clipboardRef.current.onSystemClipboard) {
      try {
        for (const item of await navigator.clipboard.read()) {
          const type = item.types.find((t) => t.startsWith("image/"))
          if (type) blob = await item.getType(type)
        }
      } catch {
        // Blocked or unsupported: fall back to what was copied inside the app
      }
    }
    await paste(blob)
  }

  const selectAll = () => {
    commitText()
    commitSelection()
    const canvas = canvasRef.current
    if (!canvas) return
    setTool("select")
    setSelection({ x: 0, y: 0, w: canvas.width, h: canvas.height, floating: null })
  }

  // ---- Text ----

  const commitText = () => {
    const text = textRef.current
    if (!text) return
    textRef.current = null
    setTextBox(null)

    const context = getContext()
    if (!context || !text.value.trim()) return
    context.fillStyle = color
    context.font = `${textSize}px ${TEXT_FONT}`
    context.textBaseline = "middle"
    text.value.split("\n").forEach((line, index) => {
      context.fillText(line, text.x, text.y + (index + 0.5) * textSize * TEXT_LINE_HEIGHT)
    })
    saveState()
  }

  const updateText = (text: { x: number; y: number; value: string } | null) => {
    textRef.current = text
    setTextBox(text)
  }

  const textBoxWidth = () => {
    const context = getContext()
    if (!context || !textBox) return 0
    context.font = `${textSize}px ${TEXT_FONT}`
    return Math.max(...textBox.value.split("\n").map((line) => context.measureText(line).width)) + textSize
  }

  // ---- Commands ----

  const undo = () => {
    updateText(null)
    const selection = selectionRef.current
    setSelection(null)
    // Undoing with a moved or pasted selection puts things back as they were
    if (selection?.floating) restoreState(stepRef.current)
    else if (stepRef.current > 0) restoreState(stepRef.current - 1)
  }

  const redo = () => {
    if (selectionRef.current?.floating) return
    setSelection(null)
    if (stepRef.current < historyRef.current.length - 1) restoreState(stepRef.current + 1)
  }

  const selectTool = (id: string) => {
    commitText()
    commitSelection()
    setTool(id)
  }

  const transform = (kind: "flipH" | "flipV" | "rotate") => {
    commitText()
    const selection = selectionRef.current
    if (selection) {
      const lifted = liftSelection(selection)
      const floating = transformImage(lifted.floating!, kind)
      setSelection({ ...lifted, w: floating.width, h: floating.height, floating })
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return
    const result = transformImage(canvas, kind)
    resizeCanvas(result.width, result.height)
    getContext()?.drawImage(result, 0, 0)
    saveState()
  }

  const changeZoom = (direction: 1 | -1) => {
    const index = ZOOM_LEVELS.indexOf(zoom) + direction
    setZoom(ZOOM_LEVELS[Math.min(Math.max(index, 0), ZOOM_LEVELS.length - 1)])
  }

  const handleFileAction = (action: string) => {
    commitText()
    commitSelection()
    const canvas = canvasRef.current
    if (!canvas) return

    switch (action) {
      case "new":
        setZoom(1)
        startBlankPicture()
        setFileName("untitled")
        break
      case "save":
        const link = document.createElement("a")
        link.download = `${fileName}.png`
        link.href = canvas.toDataURL()
        link.click()
        break
      case "open":
        const input = document.createElement("input")
        input.type = "file"
        input.accept = "image/*"
        input.onchange = (e) => {
          const file = (e.target as HTMLInputElement).files?.[0]
          if (file) {
            const reader = new FileReader()
            reader.onload = (event) => {
              const img = new Image()
              img.onload = () => {
                const ctx = canvas.getContext("2d")
                if (ctx) {
                  ctx.fillStyle = "#FFFFFF"
                  ctx.fillRect(0, 0, canvas.width, canvas.height)
                  ctx.drawImage(img, 0, 0)
                  saveState()
                }
              }
              img.src = event.target?.result as string
            }
            reader.readAsDataURL(file)
            setFileName(file.name.split(".")[0])
          }
        }
        input.click()
        break
    }
  }

  // ---- Drawing ----

  const getEventPos = (e: React.PointerEvent): Point => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) * canvas.width) / rect.width,
      y: ((e.clientY - rect.top) * canvas.height) / rect.height,
    }
  }

  const drawStroke = (from: Point, to: Point) => {
    const context = getContext()
    if (!context) return
    context.beginPath()
    context.moveTo(from.x, from.y)
    context.lineTo(to.x, to.y)
    context.strokeStyle = tool === "eraser" ? "#FFFFFF" : color
    context.lineWidth = tool === "eraser" ? 20 : tool === "pencil" ? 1 : brushSize
    context.lineCap = "round"
    context.lineJoin = "round"
    context.stroke()

    // Canvas draws nothing for a line of no length, so a click needs its own dot
    if (from.x === to.x && from.y === to.y) {
      context.beginPath()
      context.arc(from.x, from.y, context.lineWidth / 2, 0, 2 * Math.PI)
      context.fillStyle = context.strokeStyle
      context.fill()
    }
  }

  const drawShape = (context: CanvasRenderingContext2D, from: Point, to: Point) => {
    context.strokeStyle = color
    context.lineWidth = brushSize
    context.lineCap = "round"
    context.beginPath()
    if (tool === "line") {
      context.moveTo(from.x, from.y)
      context.lineTo(to.x, to.y)
    } else if (tool === "rectangle") {
      context.rect(from.x, from.y, to.x - from.x, to.y - from.y)
    } else if (tool === "circle") {
      context.arc(from.x, from.y, Math.hypot(to.x - from.x, to.y - from.y), 0, 2 * Math.PI)
    }
    context.stroke()
  }

  // The area between two corners, kept inside the picture
  const areaBetween = (a: Point, b: Point): Selection => {
    const { width, height } = canvasRef.current!
    const clamp = (value: number, max: number) => Math.min(Math.max(Math.round(value), 0), max)
    const x = clamp(Math.min(a.x, b.x), width)
    const y = clamp(Math.min(a.y, b.y), height)
    return {
      x,
      y,
      w: clamp(Math.max(a.x, b.x), width) - x,
      h: clamp(Math.max(a.y, b.y), height) - y,
      floating: null,
    }
  }

  const startDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!e.isPrimary || e.button !== 0) return
    const context = getContext()
    if (!context) return

    // Clicking away from an open text box finishes it
    if (textRef.current) {
      commitText()
      return
    }
    if (isTypingTarget(document.activeElement)) (document.activeElement as HTMLElement).blur()

    e.currentTarget.setPointerCapture(e.pointerId)
    const pos = getEventPos(e)
    const begin = (mode: DrawMode, grab: Point = { x: 0, y: 0 }) => {
      gestureRef.current = { mode, start: pos, last: pos, grab }
    }

    switch (tool) {
      case "brush":
      case "pencil":
      case "eraser":
        begin("stroke")
        drawStroke(pos, pos)
        break
      case "line":
      case "rectangle":
      case "circle":
        begin("shape")
        break
      case "text":
        begin("text")
        break
      case "select": {
        const s = selectionRef.current
        if (s && pos.x >= s.x && pos.x < s.x + s.w && pos.y >= s.y && pos.y < s.y + s.h) {
          begin("move", { x: pos.x - s.x, y: pos.y - s.y })
        } else {
          commitSelection()
          begin("select")
        }
        break
      }
      case "fill": {
        const imageData = context.getImageData(0, 0, context.canvas.width, context.canvas.height)
        context.putImageData(floodFill(imageData, pos.x, pos.y, hexToRgb(color)), 0, 0)
        saveState()
        break
      }
    }
  }

  const draw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const gesture = gestureRef.current
    if (!gesture || !e.isPrimary) return
    const pos = getEventPos(e)

    if (gesture.mode === "stroke") {
      drawStroke(gesture.last, pos)
    } else if (gesture.mode === "shape") {
      const context = previewCanvasRef.current?.getContext("2d")
      clearPreview()
      if (context) {
        context.setLineDash([5, 5]) // Dashed line for preview
        drawShape(context, gesture.start, pos)
        context.setLineDash([])
      }
    } else if (gesture.mode === "select") {
      const area = areaBetween(gesture.start, pos)
      setSelection(area.w > 1 && area.h > 1 ? area : null)
    } else if (gesture.mode === "move" && selectionRef.current) {
      const lifted = liftSelection(selectionRef.current)
      setSelection({
        ...lifted,
        x: Math.round(pos.x - gesture.grab.x),
        y: Math.round(pos.y - gesture.grab.y),
      })
    }
    gesture.last = pos
  }

  const stopDrawing = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const gesture = gestureRef.current
    if (!gesture || !e.isPrimary) return
    gestureRef.current = null
    const cancelled = e.type === "pointercancel"

    if (gesture.mode === "stroke") {
      saveState()
    } else if (gesture.mode === "shape") {
      clearPreview()
      const context = getContext()
      if (context && !cancelled) {
        drawShape(context, gesture.start, getEventPos(e))
        saveState()
      }
    } else if (gesture.mode === "text" && !cancelled) {
      updateText({ x: Math.round(gesture.start.x), y: Math.round(gesture.start.y), value: "" })
    }
  }

  // ---- Window ----

  const startDragging = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMaximized || e.button !== 0 || (e.target as HTMLElement).closest("button")) return
    e.currentTarget.setPointerCapture(e.pointerId)
    windowDragRef.current = { x: e.clientX - windowOffset.x, y: e.clientY - windowOffset.y }
  }

  const onDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = windowDragRef.current
    if (!drag) return
    // Keep part of the title bar on screen so the window can be dragged back
    const limitX = window.innerWidth - 80
    setWindowOffset({
      x: Math.min(Math.max(e.clientX - drag.x, -limitX), limitX),
      y: Math.min(Math.max(e.clientY - drag.y, 0), window.innerHeight - 60),
    })
  }

  const stopDragging = () => {
    windowDragRef.current = null
  }

  // Size the first blank picture to the window. After that only a picture nobody
  // has drawn on is resized; a real drawing keeps its size and can be scrolled.
  const handleViewportResize = () => {
    const untouched = historyRef.current.length <= 1
    if (untouched && !textRef.current && !gestureRef.current && !selectionRef.current?.floating) {
      setSelection(null)
      startBlankPicture()
    }
  }

  const handleKeyDown = (e: KeyboardEvent) => {
    if (dialog || isMinimized || isTypingTarget(e.target)) return

    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase()
      const hasSelection = selectionRef.current !== null
      if (key === "z") e.shiftKey ? redo() : undo()
      else if (key === "y") redo()
      else if (key === "a") selectAll()
      else if (key === "c" && hasSelection) copy()
      else if (key === "x" && hasSelection) cut()
      else return
      e.preventDefault()
    } else if (e.key === "Delete" || e.key === "Backspace") {
      deleteSelection()
    } else if (e.key === "Escape") {
      commitSelection()
    }
  }

  const handlePaste = (e: ClipboardEvent) => {
    if (dialog || isMinimized || isTypingTarget(e.target)) return
    e.preventDefault()
    const file = Array.from(e.clipboardData?.files ?? []).find((f) => f.type.startsWith("image/"))
    void paste(file ?? null)
  }

  // The listeners are added once and always call the latest handlers
  const handlersRef = useRef({ handleViewportResize, handleKeyDown, handlePaste })
  useEffect(() => {
    handlersRef.current = { handleViewportResize, handleKeyDown, handlePaste }
  })

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => handlersRef.current.handleKeyDown(e)
    const onPaste = (e: ClipboardEvent) => handlersRef.current.handlePaste(e)
    const observer = new ResizeObserver(() => handlersRef.current.handleViewportResize())
    if (viewportRef.current) observer.observe(viewportRef.current)
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("paste", onPaste)
    return () => {
      observer.disconnect()
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("paste", onPaste)
    }
  }, [])

  const canvasStyle = {
    width: `${canvasSize.width * zoom}px`,
    height: `${canvasSize.height * zoom}px`,
    imageRendering: "pixelated",
    touchAction: "none", // Prevent scrolling while drawing
  } as const

  const menuButton = "h-auto p-1 text-xs sm:text-sm hover:bg-gray-400"
  const titleButton = "h-6 w-6 p-0 min-w-0 text-white hover:bg-blue-700 text-xs font-bold"

  return (
    <div className={`h-dvh bg-teal-600 overflow-auto ${isMaximized ? "" : "p-2 sm:p-4"}`}>
      {isMinimized && (
        <div className="absolute bottom-4 left-4">
          <Button
            onClick={() => setIsMinimized(false)}
            className="bg-gray-300 text-black hover:bg-gray-400 px-4 py-2 shadow-lg border border-gray-500"
          >
            📄 {fileName} - Paint
          </Button>
        </div>
      )}

      {/* Minimising only hides the window, so the drawing stays intact */}
      <div
        className={`bg-gray-200 border-2 border-white shadow-xl mx-auto flex-col h-full min-h-fit select-none ${
          isMaximized ? "" : "max-w-[1200px] max-h-[800px]"
        } ${isMinimized ? "hidden" : "flex"}`}
        style={isMaximized ? undefined : { transform: `translate(${windowOffset.x}px, ${windowOffset.y}px)` }}
      >
        {/* Title Bar */}
        <div
          className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-2 py-1 flex justify-between items-center cursor-move select-none"
          style={{ touchAction: "none" }}
          onPointerDown={startDragging}
          onPointerMove={onDrag}
          onPointerUp={stopDragging}
          onPointerCancel={stopDragging}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-sm font-medium truncate">{fileName} - Paint</span>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Button variant="ghost" className={titleButton} title="Minimize" onClick={() => setIsMinimized(true)}>
              −
            </Button>
            <Button
              variant="ghost"
              className={titleButton}
              title={isMaximized ? "Restore" : "Maximize"}
              onClick={() => setIsMaximized(!isMaximized)}
            >
              {isMaximized ? "❐" : "□"}
            </Button>
          </div>
        </div>

        {/* Menu Bar */}
        <div className="bg-gray-300 px-2 py-1 text-sm flex flex-wrap gap-2 sm:gap-4 border-b border-gray-400">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={menuButton}>
                File
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleFileAction("new")}>New</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFileAction("open")}>Open...</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFileAction("save")}>Save</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={menuButton}>
                Edit
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={undo} disabled={!canUndo}>
                Undo
              </DropdownMenuItem>
              <DropdownMenuItem onClick={redo} disabled={!canRedo}>
                Redo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={cut} disabled={selectionState === "none"}>
                Cut
              </DropdownMenuItem>
              <DropdownMenuItem onClick={copy} disabled={selectionState === "none"}>
                Copy
              </DropdownMenuItem>
              <DropdownMenuItem onClick={pasteFromMenu}>Paste</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={selectAll}>Select All</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={menuButton}>
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => changeZoom(1)} disabled={zoom === ZOOM_LEVELS[ZOOM_LEVELS.length - 1]}>
                Zoom In
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => changeZoom(-1)} disabled={zoom === ZOOM_LEVELS[0]}>
                Zoom Out
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setZoom(1)} disabled={zoom === 1}>
                Normal Size
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={menuButton}>
                Image
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => transform("flipH")}>Flip Horizontal</DropdownMenuItem>
              <DropdownMenuItem onClick={() => transform("flipV")}>Flip Vertical</DropdownMenuItem>
              <DropdownMenuItem onClick={() => transform("rotate")}>Rotate 90°</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={menuButton}>
                Options
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => colorInputRef.current?.click()}>Edit Colors...</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className={menuButton}>
                Help
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => setDialog("help")}>Help Topics</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDialog("about")}>About Paint</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Toolbar */}
        <div className="bg-gray-300 p-2 border-b border-gray-400 flex flex-wrap items-center gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium hidden sm:inline">File:</span>
              <Input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-20 sm:w-32 h-7 text-xs border border-gray-500"
                placeholder="File name"
              />
            </div>

            <div className="flex items-center gap-1">
              <Button
                onClick={undo}
                disabled={!canUndo}
                className="h-7 px-2 text-xs text-black bg-gray-200 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-500"
                title="Undo (Ctrl+Z)"
              >
                <Undo className="w-3 h-3" />
              </Button>
              <Button
                onClick={redo}
                disabled={!canRedo}
                className="h-7 px-2 text-xs text-black bg-gray-200 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-500"
                title="Redo (Ctrl+Y)"
              >
                <Redo className="w-3 h-3" />
              </Button>
            </div>

            {tool === "text" ? (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium">Text:</span>
                <Input
                  type="number"
                  aria-label="Text size"
                  value={textSize}
                  onChange={(e) => setTextSize(Math.min(Math.max(1, Number(e.target.value)), 200))}
                  className="w-12 sm:w-16 h-7 text-xs border border-gray-500"
                  min="1"
                  max="200"
                />
                <span className="text-xs hidden sm:inline">px</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium hidden sm:inline">Size:</span>
                <Input
                  type="number"
                  aria-label="Brush size"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Math.max(1, Number(e.target.value)))}
                  className="w-12 sm:w-16 h-7 text-xs border border-gray-500"
                  min="1"
                  max="50"
                />
                <span className="text-xs hidden sm:inline">px</span>
              </div>
            )}
          </div>

          {/* Tool Panel - Responsive horizontal layout */}
          <div className="flex flex-wrap items-center gap-1">
            <span className="text-xs font-medium mr-2 hidden sm:inline">Tools:</span>
            {tools.map((t) => {
              const IconComponent = t.icon
              return (
                <Button
                  key={t.id}
                  variant="ghost"
                  className={`w-8 h-8 sm:w-9 sm:h-9 p-0 min-w-0 border transition-all ${
                    tool === t.id
                      ? "bg-gray-500 border-gray-600 shadow-inner text-white"
                      : "bg-gray-200 border-gray-400 hover:bg-gray-400"
                  }`}
                  onClick={() => selectTool(t.id)}
                  title={t.name}
                >
                  <IconComponent />
                </Button>
              )
            })}
          </div>
        </div>

        {/* Canvas Area - takes whatever height the toolbars leave */}
        <div className="relative flex-1 min-h-[180px] border-2 border-gray-500 bg-gray-400">
          <div ref={viewportRef} className="absolute inset-0 overflow-auto">
            <div className="relative" style={{ width: canvasStyle.width, height: canvasStyle.height }}>
              <canvas
                ref={canvasRef}
                onPointerDown={startDrawing}
                onPointerMove={draw}
                onPointerUp={stopDrawing}
                onPointerCancel={stopDrawing}
                onMouseDown={(e) => e.preventDefault()} // Keep focus in a text box that was just opened
                className={`block absolute ${tool === "text" ? "cursor-text" : "cursor-crosshair"}`}
                style={canvasStyle}
              />
              <canvas ref={previewCanvasRef} className="block absolute pointer-events-none" style={canvasStyle} />
              {textBox && (
                <textarea
                  autoFocus
                  aria-label="Text to add"
                  value={textBox.value}
                  onChange={(e) => updateText({ ...textBox, value: e.target.value })}
                  onBlur={commitText}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") updateText(null)
                  }}
                  className="absolute m-0 p-0 border-0 bg-transparent outline-dashed outline-1 outline-gray-600 resize-none overflow-hidden whitespace-pre"
                  style={{
                    left: `${textBox.x * zoom}px`,
                    top: `${textBox.y * zoom}px`,
                    width: `${textBoxWidth() * zoom}px`,
                    height: `${textBox.value.split("\n").length * textSize * TEXT_LINE_HEIGHT * zoom}px`,
                    color,
                    font: `${textSize * zoom}px/${TEXT_LINE_HEIGHT} ${TEXT_FONT}`,
                  }}
                />
              )}
            </div>
          </div>
        </div>

        {/* Color Palette - pressing a colour keeps focus, so text can be recoloured while typing */}
        <div className="bg-gray-300 p-2 border-t border-gray-400" onMouseDown={(e) => e.preventDefault()}>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="flex flex-wrap gap-1">
              {colors.map((c) => (
                <Button
                  key={c}
                  variant="ghost"
                  className={`w-6 h-6 sm:w-7 sm:h-7 p-0 min-w-0 border-2 transition-all ${
                    color === c ? "border-black shadow-lg scale-110" : "border-gray-500 hover:border-gray-700"
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                  title={`Color: ${c}`}
                />
              ))}
            </div>
            <div className="relative flex flex-col items-center flex-shrink-0">
              <button
                type="button"
                className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-black shadow-inner"
                style={{ backgroundColor: color }}
                onClick={() => colorInputRef.current?.click()}
                title="Edit Colors..."
              />
              <input
                ref={colorInputRef}
                type="color"
                aria-label="Custom color"
                tabIndex={-1}
                value={color}
                onChange={(e) => setColor(e.target.value.toUpperCase())}
                className="absolute bottom-0 w-px h-px opacity-0 pointer-events-none"
              />
              <span className="text-xs mt-1 font-mono hidden sm:block">{color}</span>
            </div>
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-gray-300 px-2 py-1 text-xs border-t border-gray-400 flex flex-wrap justify-between items-center gap-2">
          <span className="hidden sm:block">For Help, click Help Topics on the Help Menu.</span>
          <span className="sm:hidden">Help in Help Menu</span>
          <div className="flex flex-wrap gap-2 sm:gap-4 text-xs">
            <span>
              <strong className="hidden sm:inline">Tool: </strong>
              <strong>{tools.find((t) => t.id === tool)?.name}</strong>
            </span>
            <span>
              <strong className="hidden sm:inline">Size: </strong>
              <strong>{tool === "text" ? textSize : brushSize}px</strong>
            </span>
            <span>
              <strong className="hidden sm:inline">Zoom: </strong>
              <strong>{zoom * 100}%</strong>
            </span>
            <span className="hidden sm:block">
              History:{" "}
              <strong>
                {history.step + 1}/{history.length}
              </strong>
            </span>
          </div>
        </div>
      </div>

      <Dialog open={dialog !== null} onOpenChange={(open) => !open && setDialog(null)}>
        <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {dialog === "help" ? "Help Topics" : dialog === "about" ? "About Paint" : "Nothing to paste"}
            </DialogTitle>
            <DialogDescription>
              {dialog === "help"
                ? "How to use the tools."
                : dialog === "about"
                  ? "A Microsoft Paint clone that runs in your browser."
                  : "Copy a selection or an image first. If you copied an image from another app, try Ctrl+V."}
            </DialogDescription>
          </DialogHeader>
          {dialog === "help" && (
            <ul className="list-disc pl-5 space-y-2 text-sm">
              <li>
                <strong>Draw:</strong> pick a tool and a colour, then drag on the canvas. Size sets the line width.
              </li>
              <li>
                <strong>Text:</strong> click where it should go and type. Click elsewhere to finish, or press Esc to
                cancel.
              </li>
              <li>
                <strong>Select:</strong> drag a box around part of the picture, then drag it to move it. Cut, Copy and
                the Image menu work on the selection.
              </li>
              <li>
                <strong>Shortcuts:</strong> Ctrl+Z undo, Ctrl+Y redo, Ctrl+A select all, Ctrl+X, C and V to cut, copy
                and paste, Delete to clear the selection.
              </li>
              <li>
                <strong>Big pictures:</strong> use Zoom Out in the View menu to see everything.
              </li>
            </ul>
          )}
          {dialog === "about" && (
            <p className="text-sm">Your drawings stay in this browser tab. Use File, then Save, to keep one.</p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
