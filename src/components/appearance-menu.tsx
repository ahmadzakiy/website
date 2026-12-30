"use client"

import { Monitor, Moon, Palette, Sun } from "lucide-react"
import { type ReactNode, useId, useState } from "react"
import { useScenePicture } from "@/hooks/use-scene-picture"
import { type Appearance, colors, sceneColors, styles, textures, themes } from "@/lib/appearance"
import { useTheme } from "./theme-provider"

const modes = {
  system: { label: "System", Icon: Monitor },
  light: { label: "Light", Icon: Sun },
  dark: { label: "Dark", Icon: Moon },
}
const colorLabels = { mono: "Mono", spice: "Spice", sea: "Sea" }
const textureLabels = { glass: "Glass", grain: "Grain", dither: "Dither" }
const styleLabels = { dune: "Dune", galaxy: "Galaxy", ocean: "Ocean" }

type TilesProps<Value extends string> = {
  legend: string
  options: readonly Value[]
  value: Value
  onChange: (value: Value) => void
  children: (option: Value) => ReactNode
}

function Tiles<Value extends string>({
  legend,
  options,
  value,
  onChange,
  children,
}: TilesProps<Value>) {
  const name = useId()
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="appearance-tiles">
        {options.map((option) => (
          <label key={option}>
            <input
              checked={option === value}
              className="sr-only"
              name={name}
              onChange={() => onChange(option)}
              type="radio"
              value={option}
            />
            {children(option)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

type PictureProps = { look: Appearance; open: boolean; size: "style" | "texture" }

function Picture({ look, open, size }: PictureProps) {
  const picture = useScenePicture(look, open)
  return (
    <span
      aria-hidden="true"
      className="appearance-picture"
      data-size={size}
      data-style={look.style}
      data-texture={look.texture}
      style={{ backgroundImage: picture ? `url("${picture}")` : undefined }}
    />
  )
}

// Every picture shows what a click gives: the visitor's other choices, or a scene's own color.
export function AppearanceMenu() {
  const { theme, color, texture, style, setAppearance } = useTheme()
  const [open, setOpen] = useState(false)
  const id = useId()
  const modeName = useId()
  const look = { theme, color, texture, style }
  return (
    <>
      <button aria-label="Appearance" className="theme-toggle" popoverTarget={id} type="button">
        <Palette aria-hidden="true" size={17} />
      </button>
      <div
        className="appearance-menu"
        id={id}
        onToggle={(event) => setOpen(event.newState === "open")}
        popover="auto"
      >
        <Tiles
          legend="Scene"
          onChange={(value) => setAppearance({ style: value, color: sceneColors[value] })}
          options={styles}
          value={style}
        >
          {(option) => (
            <>
              <Picture
                look={{
                  ...look,
                  style: option,
                  color: option === style ? color : sceneColors[option],
                }}
                open={open}
                size="style"
              />
              {styleLabels[option]}
            </>
          )}
        </Tiles>
        <Tiles
          legend="Texture"
          onChange={(value) => setAppearance({ texture: value })}
          options={textures}
          value={texture}
        >
          {(option) => (
            <>
              <Picture look={{ ...look, texture: option }} open={open} size="texture" />
              {textureLabels[option]}
            </>
          )}
        </Tiles>
        <Tiles
          legend="Color"
          onChange={(value) => setAppearance({ color: value })}
          options={colors}
          value={color}
        >
          {(option) => (
            <>
              <span aria-hidden="true" className="appearance-swatch" data-swatch={option} />
              {colorLabels[option]}
            </>
          )}
        </Tiles>
        <fieldset>
          <legend>Mode</legend>
          <div className="appearance-options">
            {themes.map((option) => {
              const { label, Icon } = modes[option]
              return (
                <label key={option}>
                  <input
                    checked={option === theme}
                    className="sr-only"
                    name={modeName}
                    onChange={() => setAppearance({ theme: option })}
                    type="radio"
                    value={option}
                  />
                  <Icon aria-hidden="true" size={14} />
                  {label}
                </label>
              )
            })}
          </div>
        </fieldset>
      </div>
    </>
  )
}
