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

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (context) {
      context.fillStyle = "#FFFFFF"
      context.fillRect(0, 0, canvas.width, canvas.height)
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
    if (!isDrawing) return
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
        context.stroke()
        break
      case "eraser":
        context.lineTo(pos.x, pos.y)
        context.strokeStyle = "#FFFFFF"
        context.lineWidth = 20
        context.lineCap = "round"
        context.stroke()
        break
    }
  }

  const stopDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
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
        // Simple flood fill implementation would go here
        context.fillStyle = color
        context.fillRect(0, 0, canvas.width, canvas.height)
        break
    }

    setIsDrawing(false)
  }

  const startDragging = (e: React.MouseEvent<HTMLDivElement>) => {
    setDragging(true)
    setPosition({
      x: e.clientX - (containerRef.current?.offsetLeft || 0),
      y: e.clientY - (containerRef.current?.offsetTop || 0),
    })
  }

  const onDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (dragging) {
      const left = e.clientX - position.x
      const top = e.clientY - position.y
      if (containerRef.current) {
        containerRef.current.style.left = `${left}px`
        containerRef.current.style.top = `${top}px`
      }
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
                  ctx.clearRect(0, 0, canvas.width, canvas.height)
                  ctx.drawImage(img, 0, 0)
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

  if (isMinimized) {
    return (
      <div className="h-screen bg-teal-600 overflow-hidden">
        <div className="absolute bottom-4 left-4">
          <Button onClick={() => setIsMinimized(false)} className="bg-gray-300 text-black hover:bg-gray-400 px-4 py-2">
            {fileName} - Paint
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-teal-600 overflow-hidden">
      <div
        ref={containerRef}
        className="absolute bg-gray-200 border-2 border-white shadow-md"
        style={{ width: "900px", left: "50%", top: "50%", transform: "translate(-50%, -50%)" }}
      >
        {/* Title Bar */}
        <div
          className="bg-blue-900 text-white px-2 py-1 flex justify-between items-center cursor-move"
          onMouseDown={startDragging}
          onMouseMove={onDrag}
          onMouseUp={stopDragging}
          onMouseLeave={stopDragging}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm">{fileName} - Paint</span>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              className="h-6 w-6 p-0 min-w-0 text-white hover:bg-blue-700 text-xs"
              onClick={() => setIsMinimized(true)}
            >
              _
            </Button>
            <Button variant="ghost" className="h-6 w-6 p-0 min-w-0 text-white hover:bg-blue-700 text-xs">
              □
            </Button>
            <Button
              variant="ghost"
              className="h-6 w-6 p-0 min-w-0 text-white hover:bg-blue-700 text-xs"
              onClick={() => window.close()}
            >
              ×
            </Button>
          </div>
        </div>

        {/* Menu Bar */}
        <div className="bg-gray-300 px-2 py-1 text-sm flex gap-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-sm">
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
              <Button variant="ghost" className="h-auto p-1 text-sm">
                Edit
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Undo</DropdownMenuItem>
              <DropdownMenuItem>Redo</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Cut</DropdownMenuItem>
              <DropdownMenuItem>Copy</DropdownMenuItem>
              <DropdownMenuItem>Paste</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-sm">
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
              <Button variant="ghost" className="h-auto p-1 text-sm">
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
              <Button variant="ghost" className="h-auto p-1 text-sm">
                Options
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>Edit Colors...</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="h-auto p-1 text-sm">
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
          <div className="flex items-center gap-2 mb-2">
            <Input
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-32 h-6 text-xs"
              placeholder="File name"
            />
            <div className="flex items-center gap-1">
              <span className="text-xs">Size:</span>
              <Input
                type="number"
                value={brushSize}
                onChange={(e) => setBrushSize(Number(e.target.value))}
                className="w-12 h-6 text-xs"
                min="1"
                max="50"
              />
            </div>
          </div>
        </div>

        <div className="flex">
          {/* Tool Panel */}
          <div className="w-16 bg-gray-300 p-1 border-r border-gray-400">
            <div className="grid grid-cols-2 gap-1">
              {tools.map((t) => (
                <Button
                  key={t.id}
                  variant="ghost"
                  className={`w-7 h-7 p-0 min-w-0 text-xs ${
                    tool === t.id ? "bg-gray-400 border border-gray-500 shadow-inner" : ""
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
          <div className="flex-grow overflow-auto border border-gray-400" style={{ width: "724px", height: "500px" }}>
            <canvas
              ref={canvasRef}
              width={2000}
              height={2000}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseOut={stopDrawing}
              className="cursor-crosshair"
            />
          </div>
        </div>

        {/* Color Palette */}
        <div className="flex bg-gray-300 p-2 border-t border-gray-400">
          <div className="flex flex-wrap gap-1">
            {colors.map((c) => (
              <Button
                key={c}
                variant="ghost"
                className={`w-6 h-6 p-0 min-w-0 border ${color === c ? "ring-2 ring-gray-600" : "border-gray-400"}`}
                style={{ backgroundColor: c }}
                onClick={() => setColor(c)}
              />
            ))}
          </div>
          <div className="ml-4 flex items-center gap-2">
            <div className="w-8 h-8 border-2 border-gray-600" style={{ backgroundColor: color }}></div>
            <span className="text-xs">Current: {color}</span>
          </div>
        </div>

        {/* Status Bar */}
        <div className="bg-gray-300 px-2 py-1 text-xs border-t border-gray-400">
          For Help, click Help Topics on the Help Menu. | Tool: {tools.find((t) => t.id === tool)?.name} | Size:{" "}
          {brushSize}px
        </div>
      </div>
    </div>
  )
}
