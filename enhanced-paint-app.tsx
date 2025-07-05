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
  { id: "brush", name: "Brush", icon: "🖌️" },
  { id: "pencil", name: "Pencil", icon: "✏️" },
  { id: "eraser", name: "Eraser", icon: "🧽" },
  { id: "fill", name: "Fill", icon: "🪣" },
  { id: "line", name: "Line", icon: "📏" },
  { id: "rectangle", name: "Rectangle", icon: "⬜" },
  { id: "circle", name: "Circle", icon: "⭕" },
  { id: "text", name: "Text", icon: "A" },
]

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

    if (tool === "brush" || tool === "pencil" || tool === "eraser") {
      context.beginPath()
      context.moveTo(pos.x, pos.y)
    }
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || dragging) return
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
      case "eraser":
        context.lineTo(pos.x, pos.y)
        context.strokeStyle = "#FFFFFF"
        context.lineWidth = 20
        context.lineCap = "round"
        context.lineJoin = "round"
        context.stroke()
        break
    }
  }

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || dragging) return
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
      case "fill":
        context.fillStyle = color
        context.fillRect(0, 0, canvas.width, canvas.height)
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

        {/* Menu Bar */}
        <div className="bg-gray-300 px-2 py-1 text-sm flex gap-4 border-b border-gray-400">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-sm hover:bg-gray-400">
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
              <Button variant="ghost" className="h-auto p-1 text-sm hover:bg-gray-400">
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
              <Button variant="ghost" className="h-auto p-1 text-sm hover:bg-gray-400">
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
              <Button variant="ghost" className="h-auto p-1 text-sm hover:bg-gray-400">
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
              <Button variant="ghost" className="h-auto p-1 text-sm hover:bg-gray-400">
                Options
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit Colors...</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-sm hover:bg-gray-400">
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
          <div className="flex items-center gap-4 mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium">File:</span>
              <Input
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="w-32 h-7 text-xs border border-gray-500"
                placeholder="File name"
              />
            </div>

            <div className="flex items-center gap-2">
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
              <span className="text-xs font-medium">Size:</span>
              <Input
                type="number"
                value={brushSize}
                onChange={(e) => setBrushSize(Math.max(1, Number(e.target.value)))}
                className="w-16 h-7 text-xs border border-gray-500"
                min="1"
                max="50"
              />
              <span className="text-xs">px</span>
            </div>
          </div>
        </div>

        <div className="flex">
          {/* Tool Panel */}
          <div className="w-20 bg-gray-300 p-2 border-r border-gray-400">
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

          {/* Canvas Area */}
          <div
            className="flex-grow overflow-auto border-2 border-gray-500 bg-white"
            style={{ width: "720px", height: "500px" }}
          >
            <canvas
              ref={canvasRef}
              width={2000}
              height={2000}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              className="cursor-crosshair block"
              style={{ imageRendering: "pixelated" }}
            />
          </div>
        </div>

        {/* Color Palette */}
        <div className="bg-gray-300 p-2 border-t border-gray-400">
          <div className="flex items-center gap-4">
            <div className="flex flex-wrap gap-1">
              {colors.map((c) => (
                <Button
                  key={c}
                  variant="ghost"
                  className={`w-6 h-6 p-0 min-w-0 border-2 transition-all ${
                    color === c ? "border-black shadow-lg scale-110" : "border-gray-500 hover:border-gray-700"
                  }`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                  title={`Color: ${c}`}
                />
              ))}
            </div>
            <div className="flex items-center gap-3 ml-4">
              <div className="flex flex-col items-center">
                <div className="w-10 h-10 border-2 border-black shadow-inner" style={{ backgroundColor: color }}></div>
                <span className="text-xs mt-1 font-mono">{color}</span>
              </div>
            </div>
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
            <span>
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
