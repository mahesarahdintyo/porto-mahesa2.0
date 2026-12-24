"use client"

import { PortfolioDataProvider } from "./portfolio-data-provider"
import { HanakageThemeProvider } from "./theme-provider"
import { GraphicsProvider } from "./graphics-provider"
import { ParticleCanvas } from "./particle-canvas"
import { Atmosphere } from "./atmosphere"
import { ShrineCourtyard } from "./shrine-courtyard"

export function HanakageExperience() {
  return (
    <PortfolioDataProvider>
      <HanakageThemeProvider>
        <GraphicsProvider>
          {/* Fixed background layers: atmosphere gradients + falling embers/gold leaf */}
          <Atmosphere />
          <ParticleCanvas />
          {/* Main interactive shrine courtyard navigation */}
          <ShrineCourtyard />
        </GraphicsProvider>
      </HanakageThemeProvider>
    </PortfolioDataProvider>
  )
}
