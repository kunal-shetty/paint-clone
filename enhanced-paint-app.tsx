"use client"

import type React from "react"
import { useRef, useState, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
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

export default function Component() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const previewCanvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [color, setColor] = useState("#000000")
  const [tool, setTool] = useState("brush")
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState("untitled")
  const [isMinimized, setIsMinimized] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
  const [currentPos, setCurrentPos] = useState({ x: 0, y: 0 })
  const [brushSize, setBrushSize] = useState(2)

  // Undo/Redo state
  const [history, setHistory] = useState<ImageData[]>([])
  const [historyStep, setHistoryStep] = useState(-1)

  // Save canvas state to history
  const saveState = useCallback(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!context || !canvas) return

    const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
    const newHistory = history.slice(0, historyStep + 1)
    newHistory.push(imageData)

    // Limit history to 50 states to prevent memory issues
    if (newHistory.length > 50) {
      newHistory.shift()
    } else {
      setHistoryStep(historyStep + 1)
    }

    setHistory(newHistory)
  }, [history, historyStep])

  // Undo function
  const undo = useCallback(() => {
    if (historyStep > 0) {
      const canvas = canvasRef.current
      const context = canvas?.getContext("2d")
      if (!context || !canvas) return

      setHistoryStep(historyStep - 1)
      const imageData = history[historyStep - 1]
      context.putImageData(imageData, 0, 0)
    }
  }, [history, historyStep])

  // Redo function
  const redo = useCallback(() => {
    if (historyStep < history.length - 1) {
      const canvas = canvasRef.current
      const context = canvas?.getContext("2d")
      if (!context || !canvas) return

      setHistoryStep(historyStep + 1)
      const imageData = history[historyStep + 1]
      context.putImageData(imageData, 0, 0)
    }
  }, [history, historyStep])

  // Add responsive state and effects
  const [windowSize, setWindowSize] = useState({ width: 900, height: 600 })

  // Responsive sizing effect
  useEffect(() => {
    const updateSize = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight

      // Calculate responsive dimensions with padding
      const maxWidth = Math.min(vw - 20, 1200) // Reduced padding for mobile
      const maxHeight = Math.min(vh - 20, 800) // Reduced padding for mobile

      // Minimum sizes - smaller for mobile
      const minWidth = Math.max(maxWidth, vw < 768 ? 320 : 600)
      const minHeight = Math.max(maxHeight, vh < 768 ? 400 : 400)

      setWindowSize({
        width: minWidth,
        height: minHeight,
      })
    }

    updateSize()
    window.addEventListener("resize", updateSize)
    return () => window.removeEventListener("resize", updateSize)
  }, [])

  // Calculate canvas size based on window size
  const canvasWidth = Math.max(windowSize.width - 40, 280)
  const canvasHeight = Math.max(windowSize.height - 280, 200)

  // Initialize canvas and save initial state
  useEffect(() => {
    const canvas = canvasRef.current
    const previewCanvas = previewCanvasRef.current
    const context = canvas?.getContext("2d")
    const previewContext = previewCanvas?.getContext("2d")

    if (context && canvas) {
      // Update canvas size
      canvas.width = canvasWidth
      canvas.height = canvasHeight

      context.fillStyle = "#FFFFFF"
      context.fillRect(0, 0, canvas.width, canvas.height)

      // Save initial state
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      setHistory([imageData])
      setHistoryStep(0)
    }

    if (previewContext && previewCanvas) {
      previewCanvas.width = canvasWidth
      previewCanvas.height = canvasHeight
    }
  }, [canvasWidth, canvasHeight])

  // Unified function to get coordinates from mouse or touch events
  const getEventPos = useCallback((e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }

    const rect = canvas.getBoundingClientRect()
    let clientX: number, clientY: number

    if ("touches" in e) {
      // Touch event
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else if (e.changedTouches.length > 0) {
        clientX = e.changedTouches[0].clientX
        clientY = e.changedTouches[0].clientY
      } else {
        return { x: 0, y: 0 }
      }
    } else {
      // Mouse event
      clientX = e.clientX
      clientY = e.clientY
    }

    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    }
  }, [])

  // Draw preview shape
  const drawPreview = useCallback(
    (startPos: { x: number; y: number }, currentPos: { x: number; y: number }) => {
      const previewCanvas = previewCanvasRef.current
      const previewContext = previewCanvas?.getContext("2d")
      if (!previewContext || !previewCanvas) return

      // Clear preview canvas
      previewContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height)

      previewContext.strokeStyle = color
      previewContext.lineWidth = brushSize
      previewContext.lineCap = "round"
      previewContext.setLineDash([5, 5]) // Dashed line for preview

      switch (tool) {
        case "line":
          previewContext.beginPath()
          previewContext.moveTo(startPos.x, startPos.y)
          previewContext.lineTo(currentPos.x, currentPos.y)
          previewContext.stroke()
          break
        case "rectangle":
          const width = currentPos.x - startPos.x
          const height = currentPos.y - startPos.y
          previewContext.strokeRect(startPos.x, startPos.y, width, height)
          break
        case "circle":
          const radius = Math.sqrt(Math.pow(currentPos.x - startPos.x, 2) + Math.pow(currentPos.y - startPos.y, 2))
          previewContext.beginPath()
          previewContext.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI)
          previewContext.stroke()
          break
      }

      previewContext.setLineDash([]) // Reset line dash
    },
    [tool, color, brushSize],
  )

  // Unified start drawing function for mouse and touch
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (dragging) return // Prevent drawing while dragging window

    // Prevent default touch behaviors
    if ("touches" in e) {
      e.preventDefault()
    }

    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!context) return

    const pos = getEventPos(e)
    setStartPos(pos)
    setCurrentPos(pos)
    setIsDrawing(true)

    if (tool === "brush" || tool === "pencil" || tool === "eraser") {
      context.beginPath()
      context.moveTo(pos.x, pos.y)
    } else if (tool === "fill") {
      // Perform flood fill
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const newColor = hexToRgb(color)
      const filledImageData = floodFill(imageData, pos.x, pos.y, newColor)
      context.putImageData(filledImageData, 0, 0)
      setIsDrawing(false)
      setTimeout(() => saveState(), 10)
    }
  }

  // Unified draw function for mouse and touch
  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || dragging) return

    // Prevent default touch behaviors
    if ("touches" in e) {
      e.preventDefault()
    }

    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!context) return

    const pos = getEventPos(e)
    setCurrentPos(pos)

    switch (tool) {
      case "brush":
      case "pencil":
        context.lineTo(pos.x, pos.y)
        context.strokeStyle = color
        context.lineWidth = tool === "pencil" ? 1 : brushSize
        context.lineCap = "round"
        context.lineJoin = "round"
        context.stroke()
        break
      case "eraser":
        context.lineTo(pos.x, pos.y)
        context.strokeStyle = "#FFFFFF"
        context.lineWidth = 20
        context.lineCap = "round"
        context.lineJoin = "round"
        context.stroke()
        break
      case "line":
      case "rectangle":
      case "circle":
        // Draw preview for shape tools
        drawPreview(startPos, pos)
        break
    }
  }

  // Unified stop drawing function for mouse and touch
  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing || dragging || tool === "fill") return

    // Prevent default touch behaviors
    if ("touches" in e) {
      e.preventDefault()
    }

    const canvas = canvasRef.current
    const previewCanvas = previewCanvasRef.current
    const context = canvas?.getContext("2d")
    const previewContext = previewCanvas?.getContext("2d")
    if (!context) return

    const pos = getEventPos(e)

    // Clear preview
    if (previewContext && previewCanvas) {
      previewContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height)
    }

    switch (tool) {
      case "line":
        context.beginPath()
        context.moveTo(startPos.x, startPos.y)
        context.lineTo(pos.x, pos.y)
        context.strokeStyle = color
        context.lineWidth = brushSize
        context.lineCap = "round"
        context.stroke()
        break
      case "rectangle":
        const width = pos.x - startPos.x
        const height = pos.y - startPos.y
        context.strokeStyle = color
        context.lineWidth = brushSize
        context.strokeRect(startPos.x, startPos.y, width, height)
        break
      case "circle":
        const radius = Math.sqrt(Math.pow(pos.x - startPos.x, 2) + Math.pow(pos.y - startPos.y, 2))
        context.beginPath()
        context.arc(startPos.x, startPos.y, radius, 0, 2 * Math.PI)
        context.strokeStyle = color
        context.lineWidth = brushSize
        context.stroke()
        break
    }

    setIsDrawing(false)
    // Save state after drawing is complete
    setTimeout(() => saveState(), 10)
  }

  const startDragging = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(true)
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      let clientX: number, clientY: number

      if ("touches" in e) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else {
        clientX = e.clientX
        clientY = e.clientY
      }

      setPosition({
        x: clientX - rect.left,
        y: clientY - rect.top,
      })
    }
  }

  const onDrag = (e: React.MouseEvent<HTMLDivElement> | React.TouchEvent<HTMLDivElement>) => {
    if (dragging && containerRef.current) {
      e.preventDefault()

      let clientX: number, clientY: number

      if ("touches" in e) {
        clientX = e.touches[0].clientX
        clientY = e.touches[0].clientY
      } else {
        clientX = e.clientX
        clientY = e.clientY
      }

      const left = clientX - position.x
      const top = clientY - position.y
      containerRef.current.style.left = `${left}px`
      containerRef.current.style.top = `${top}px`
      containerRef.current.style.transform = "none"
    }
  }

  const stopDragging = () => {
    setDragging(false)
  }

  const handleFileAction = (action: string) => {
    const canvas = canvasRef.current
    if (!canvas) return

    switch (action) {
      case "new":
        const context = canvas.getContext("2d")
        if (context) {
          context.fillStyle = "#FFFFFF"
          context.fillRect(0, 0, canvas.width, canvas.height)
          // Reset history
          const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
          setHistory([imageData])
          setHistoryStep(0)
        }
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
                  // Save state after loading image
                  setTimeout(() => saveState(), 10)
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

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "z":
            e.preventDefault()
            if (e.shiftKey) {
              redo()
            } else {
              undo()
            }
            break
          case "y":
            e.preventDefault()
            redo()
            break
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [undo, redo])

  if (isMinimized) {
    return (
      <div className="h-screen bg-teal-600 overflow-hidden">
        <div className="absolute bottom-4 left-4">
          <Button
            onClick={() => setIsMinimized(false)}
            className="bg-gray-300 text-black hover:bg-gray-400 px-4 py-2 shadow-lg border border-gray-500"
          >
            📄 {fileName} - Paint
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-teal-600 overflow-hidden p-2 sm:p-4">
      <div
        ref={containerRef}
        className="bg-gray-200 border-2 border-white shadow-xl mx-auto"
        style={{
          width: `${windowSize.width}px`,
          height: `${windowSize.height}px`,
          maxWidth: "100%",
          maxHeight: "100%",
          userSelect: "none",
          position: "relative",
          top: "0",
          left: "0",
          transform: "none",
          touchAction: "none", // Prevent default touch behaviors
        }}
      >
        {/* Title Bar */}
        <div
          className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-2 py-1 flex justify-between items-center cursor-move select-none"
          onMouseDown={startDragging}
          onMouseMove={onDrag}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
          onTouchStart={startDragging}
          onTouchMove={onDrag}
          onTouchEnd={stopDragging}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium truncate">{fileName} - Paint</span>
          </div>
          <div className="flex gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              className="h-6 w-6 p-0 min-w-0 text-white hover:bg-blue-700 text-xs font-bold"
              onClick={() => setIsMinimized(true)}
            >
              −
            </Button>
            <Button variant="ghost" className="h-6 w-6 p-0 min-w-0 text-white hover:bg-blue-700 text-xs font-bold">
              □
            </Button>
            <Button
              variant="ghost"
              className="h-6 w-6 p-0 min-w-0 text-white hover:bg-red-600 text-xs font-bold"
              onClick={() => window.close()}
            >
              ×
            </Button>
          </div>
        </div>

        {/* Menu Bar */}
        <div className="bg-gray-300 px-2 py-1 text-sm flex flex-wrap gap-2 sm:gap-4 border-b border-gray-400">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-xs sm:text-sm hover:bg-gray-400">
                File
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => handleFileAction("new")}>New</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFileAction("open")}>Open...</DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleFileAction("save")}>Save</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => window.close()}>Exit</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-xs sm:text-sm hover:bg-gray-400">
                Edit
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={undo} disabled={historyStep <= 0}>
                Undo
              </DropdownMenuItem>
              <DropdownMenuItem onClick={redo} disabled={historyStep >= history.length - 1}>
                Redo
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Cut</DropdownMenuItem>
              <DropdownMenuItem>Copy</DropdownMenuItem>
              <DropdownMenuItem>Paste</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-xs sm:text-sm hover:bg-gray-400">
                View
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Zoom In</DropdownMenuItem>
              <DropdownMenuItem>Zoom Out</DropdownMenuItem>
              <DropdownMenuItem>Normal Size</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-xs sm:text-sm hover:bg-gray-400">
                Image
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Flip Horizontal</DropdownMenuItem>
              <DropdownMenuItem>Flip Vertical</DropdownMenuItem>
              <DropdownMenuItem>Rotate 90°</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-xs sm:text-sm hover:bg-gray-400">
                Options
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit Colors...</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-xs sm:text-sm hover:bg-gray-400">
                Help
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Help Topics</DropdownMenuItem>
              <DropdownMenuItem>About Paint</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Toolbar */}
        <div className="bg-gray-300 p-2 border-b border-gray-400">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-2">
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
                disabled={historyStep <= 0}
                className="h-7 px-2 text-xs bg-gray-200 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-500"
                title="Undo (Ctrl+Z)"
              >
                <Undo className="w-3 h-3" />
              </Button>
              <Button
                onClick={redo}
                disabled={historyStep >= history.length - 1}
                className="h-7 px-2 text-xs bg-gray-200 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-500"
                title="Redo (Ctrl+Y)"
              >
                <Redo className="w-3 h-3" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-medium hidden sm:inline">Size:</span>
              <Input
                type="number"
                value={brushSize}
                onChange={(e) => setBrushSize(Math.max(1, Number(e.target.value)))}
                className="w-12 sm:w-16 h-7 text-xs border border-gray-500"
                min="1"
                max="50"
              />
              <span className="text-xs hidden sm:inline">px</span>
            </div>
          </div>

          {/* Tool Panel - Responsive horizontal layout */}
          <div className="flex flex-wrap items-center gap-1 mb-2">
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
                  onClick={() => setTool(t.id)}
                  title={t.name}
                >
                  <IconComponent />
                </Button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-col" style={{ height: `${windowSize.height - 200}px` }}>
          {/* Canvas Area */}
          <div
            className="flex-grow overflow-auto border-2 border-gray-500 bg-white relative"
            style={{
              minHeight: "150px",
              maxHeight: `${canvasHeight}px`,
              touchAction: "none", // Prevent scrolling on touch
            }}
          >
            <canvas
              ref={canvasRef}
              width={canvasWidth}
              height={canvasHeight}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="cursor-crosshair block absolute"
              style={{
                imageRendering: "pixelated",
                touchAction: "none", // Prevent default touch behaviors
              }}
            />
            <canvas
              ref={previewCanvasRef}
              width={canvasWidth}
              height={canvasHeight}
              className="cursor-crosshair block absolute pointer-events-none"
              style={{
                imageRendering: "pixelated",
                touchAction: "none",
              }}
            />
          </div>
        </div>

        {/* Color Palette */}
        <div className="bg-gray-300 p-2 border-t border-gray-400">
          <div className="flex flex-wrap items-center gap-2 sm:gap-4">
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
            <div className="flex items-center gap-3 ml-2">
              <div className="flex flex-col items-center">
                <div
                  className="w-8 h-8 sm:w-10 sm:h-10 border-2 border-black shadow-inner"
                  style={{ backgroundColor: color }}
                ></div>
                <span className="text-xs mt-1 font-mono hidden sm:block">{color}</span>
              </div>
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
              <strong>{brushSize}px</strong>
            </span>
            <span className="hidden sm:block">
              History:{" "}
              <strong>
                {historyStep + 1}/{history.length}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
