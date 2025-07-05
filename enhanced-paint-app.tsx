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

const tools = [
  { id: "pencil", name: "Pencil", icon: "✏️" },
  { id: "brush", name: "Brush", icon: "🖌️" },
  { id: "fill", name: "Fill", icon: "🪣" },
  { id: "select", name: "Select", icon: "📋" },
  { id: "line", name: "Line", icon: "📏" },
  { id: "rectangle", name: "Rectangle", icon: "⬜" },
  { id: "circle", name: "Circle", icon: "⭕" },
  { id: "text", name: "Text", icon: "A" },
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
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [color, setColor] = useState("#000000")
  const [tool, setTool] = useState("brush")
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const [fileName, setFileName] = useState("untitled")
  const [isMinimized, setIsMinimized] = useState(false)
  const [startPos, setStartPos] = useState({ x: 0, y: 0 })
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

  // Initialize canvas and save initial state
  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (context && canvas) {
      context.fillStyle = "#FFFFFF"
      context.fillRect(0, 0, canvas.width, canvas.height)

      // Save initial state
      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      setHistory([imageData])
      setHistoryStep(0)
    }
  }, [])

  const getMousePos = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    }
  }, [])

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (dragging) return // Prevent drawing while dragging window

    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!context) return

    const pos = getMousePos(e)
    setStartPos(pos)
    setIsDrawing(true)

    if (tool === "brush" || tool === "pencil") {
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

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || dragging || tool === "fill") return
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!context) return

    const pos = getMousePos(e)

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
    }
  }

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || dragging || tool === "fill") return
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!context) return

    const pos = getMousePos(e)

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

  const startDragging = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault()
    setDragging(true)
    const rect = containerRef.current?.getBoundingClientRect()
    if (rect) {
      setPosition({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      })
    }
  }

  const onDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragging && containerRef.current) {
      e.preventDefault()
      const left = e.clientX - position.x
      const top = e.clientY - position.y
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
    <div className="h-screen bg-teal-600 overflow-hidden">
      <div
        ref={containerRef}
        className="absolute bg-gray-200 border-2 border-white shadow-xl"
        style={{
          width: "900px",
          height: "600px",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          userSelect: "none",
        }}
      >
        {/* Title Bar */}
        <div
          className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-2 py-1 flex justify-between items-center cursor-move select-none"
          onMouseDown={startDragging}
          onMouseMove={onDrag}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">{fileName} - Paint</span>
          </div>
          <div className="flex gap-1">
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

        {/* Top Toolbar */}
        <div className="bg-gray-300 px-3 py-2 border-b border-gray-400">
          <div className="flex items-center gap-4">
            {/* File Section */}
            <div className="flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-auto px-2 py-1 text-sm hover:bg-gray-400">
                    File:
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

              <Input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-32 h-7 text-xs border border-gray-500"
                placeholder="File name"
              />
            </div>

            {/* Undo/Redo */}
            <div className="flex items-center gap-1">
              <Button
                onClick={undo}
                disabled={historyStep <= 0}
                className="h-8 w-8 p-0 bg-gray-200 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-500"
                title="Undo (Ctrl+Z)"
              >
                <Undo className="w-4 h-4" />
              </Button>
              <Button
                onClick={redo}
                disabled={historyStep >= history.length - 1}
                className="h-8 w-8 p-0 bg-gray-200 hover:bg-gray-400 disabled:opacity-50 disabled:cursor-not-allowed border border-gray-500"
                title="Redo (Ctrl+Y)"
              >
                <Redo className="w-4 h-4" />
              </Button>
            </div>

            {/* Brush Size */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium">Size:</span>
              <Input
                type="number"
                value={brushSize}
                onChange={(e) => setBrushSize(Math.max(1, Number(e.target.value)))}
                className="w-16 h-7 text-xs border border-gray-500"
                min="1"
                max="50"
              />
            </div>
          </div>
        </div>

        <div className="flex h-full">
          {/* Left Sidebar with Tools */}
          <div className="w-20 bg-gray-300 border-r border-gray-400 flex flex-col">
            {/* Tool Panel */}
            <div className="p-2">
              <div className="grid grid-cols-2 gap-1">
                {tools.map((t) => (
                  <Button
                    key={t.id}
                    variant="ghost"
                    className={`w-8 h-8 p-0 min-w-0 text-sm border transition-all ${
                      tool === t.id
                        ? "bg-gray-500 border-gray-600 shadow-inner text-white"
                        : "bg-gray-200 border-gray-400 hover:bg-gray-400"
                    }`}
                    onClick={() => setTool(t.id)}
                    title={t.name}
                  >
                    {t.icon}
                  </Button>
                ))}
              </div>
            </div>

            {/* Color Palette */}
            <div className="p-2 border-t border-gray-400">
              <div className="grid grid-cols-2 gap-1 mb-2">
                {colors.slice(0, 14).map((c) => (
                  <Button
                    key={c}
                    variant="ghost"
                    className={`w-8 h-4 p-0 min-w-0 border transition-all ${
                      color === c ? "border-black shadow-lg scale-105" : "border-gray-500 hover:border-gray-700"
                    }`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                    title={`Color: ${c}`}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1">
                {colors.slice(14).map((c) => (
                  <Button
                    key={c}
                    variant="ghost"
                    className={`w-8 h-4 p-0 min-w-0 border transition-all ${
                      color === c ? "border-black shadow-lg scale-105" : "border-gray-500 hover:border-gray-700"
                    }`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                    title={`Color: ${c}`}
                  />
                ))}
              </div>

              {/* Current Color Display */}
              <div className="mt-2 flex justify-center">
                <div className="w-12 h-8 border-2 border-black shadow-inner" style={{ backgroundColor: color }}></div>
              </div>
            </div>
          </div>

          {/* Canvas Area */}
          <div className="flex-1 bg-yellow-400 overflow-auto">
            <canvas
              ref={canvasRef}
              width={800}
              height={600}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="cursor-crosshair block bg-white"
              style={{ imageRendering: "pixelated" }}
            />
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-gray-300 px-2 py-1 text-xs border-t border-gray-400 flex justify-between items-center">
          <span>For Help, click Help Topics on the Help Menu.</span>
          <div className="flex gap-4">
            <span>
              Tool: <strong>{tools.find((t) => t.id === tool)?.name}</strong>
            </span>
            <span>
              Size: <strong>{brushSize}px</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
