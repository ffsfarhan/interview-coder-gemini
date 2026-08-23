// ConfigHelper.ts
import fs from "node:fs"
import path from "node:path"
import { app } from "electron"
import { EventEmitter } from "events"

interface Config {
  apiKey: string;
  extractionModel: string;
  solutionModel: string;
  debuggingModel: string;
  language: string;
  opacity: number;
}

export class ConfigHelper extends EventEmitter {
  private configPath: string;

  private defaultConfig: Config = {
    apiKey: "",
    extractionModel: "gemini-3.6-flash",
    solutionModel: "gemini-3.6-flash",
    debuggingModel: "gemini-3.6-flash",
    language: "python",
    opacity: 1.0
  };

  constructor() {
    super();

    // Use the app's user data directory to store the config
    try {
      this.configPath = path.join(
        app.getPath("userData"),
        "config.json"
      );

      console.log("Config path:", this.configPath);
    } catch (err) {
      console.warn(
        "Could not access user data path, using fallback"
      );

      this.configPath = path.join(
        process.cwd(),
        "config.json"
      );
    }

    this.ensureConfigExists();
  }

  /**
   * Ensure config file exists
   */
  private ensureConfigExists(): void {
    try {
      if (!fs.existsSync(this.configPath)) {
        this.saveConfig(this.defaultConfig);
      }
    } catch (err) {
      console.error(
        "Error ensuring config exists:",
        err
      );
    }
  }

  /**
   * Validate and sanitize Gemini model selection
   */
  private sanitizeModelSelection(
    model: string
  ): string {
    const allowedModels = [
      "gemini-3.6-flash",
      "gemini-3.6-flash"
    ];

    if (!allowedModels.includes(model)) {
      console.warn(
        `Invalid Gemini model specified: ${model}. ` +
        `Using default model: gemini-3.6-flash`
      );

      return "gemini-3.6-flash";
    }

    return model;
  }

  /**
   * Load configuration
   */
  public loadConfig(): Config {
    try {
      if (fs.existsSync(this.configPath)) {
        const configData = fs.readFileSync(
          this.configPath,
          "utf8"
        );

        const config = JSON.parse(configData);

        // Make sure the API key exists as a string
        if (typeof config.apiKey !== "string") {
          config.apiKey = "";
        }

        // Sanitize model selections
        if (config.extractionModel) {
          config.extractionModel =
            this.sanitizeModelSelection(
              config.extractionModel
            );
        }

        if (config.solutionModel) {
          config.solutionModel =
            this.sanitizeModelSelection(
              config.solutionModel
            );
        }

        if (config.debuggingModel) {
          config.debuggingModel =
            this.sanitizeModelSelection(
              config.debuggingModel
            );
        }

        return {
          ...this.defaultConfig,
          ...config
        };
      }

      // If no config exists, create default config
      this.saveConfig(this.defaultConfig);

      return this.defaultConfig;

    } catch (err) {
      console.error(
        "Error loading config:",
        err
      );

      return this.defaultConfig;
    }
  }

  /**
   * Save configuration to disk
   */
  public saveConfig(config: Config): void {
    try {
      const configDir = path.dirname(
        this.configPath
      );

      if (!fs.existsSync(configDir)) {
        fs.mkdirSync(configDir, {
          recursive: true
        });
      }

      fs.writeFileSync(
        this.configPath,
        JSON.stringify(config, null, 2)
      );

    } catch (err) {
      console.error(
        "Error saving config:",
        err
      );
    }
  }

  /**
   * Update configuration
   */
  public updateConfig(
    updates: Partial<Config>
  ): Config {
    try {
      const currentConfig = this.loadConfig();

      // If a model is being changed, make sure
      // it is a valid Gemini model.
      if (updates.extractionModel) {
        updates.extractionModel =
          this.sanitizeModelSelection(
            updates.extractionModel
          );
      }

      if (updates.solutionModel) {
        updates.solutionModel =
          this.sanitizeModelSelection(
            updates.solutionModel
          );
      }

      if (updates.debuggingModel) {
        updates.debuggingModel =
          this.sanitizeModelSelection(
            updates.debuggingModel
          );
      }

      const newConfig: Config = {
        ...currentConfig,
        ...updates
      };

      this.saveConfig(newConfig);

      // Emit update event when AI-related settings change
      if (
        updates.apiKey !== undefined ||
        updates.extractionModel !== undefined ||
        updates.solutionModel !== undefined ||
        updates.debuggingModel !== undefined ||
        updates.language !== undefined
      ) {
        this.emit(
          "config-updated",
          newConfig
        );
      }

      return newConfig;

    } catch (error) {
      console.error(
        "Error updating config:",
        error
      );

      return this.defaultConfig;
    }
  }

  /**
   * Check if the Gemini API key is configured
   */
  public hasApiKey(): boolean {
    const config = this.loadConfig();

    return (
      !!config.apiKey &&
      config.apiKey.trim().length > 0
    );
  }

  /**
   * Validate Gemini API key format
   */
  public isValidApiKeyFormat(
    apiKey: string
  ): boolean {
    return apiKey.trim().length >= 10;
  }

  /**
   * Get stored opacity value
   */
  public getOpacity(): number {
    const config = this.loadConfig();

    return config.opacity !== undefined
      ? config.opacity
      : 1.0;
  }

  /**
   * Set window opacity
   */
  public setOpacity(
    opacity: number
  ): void {
    const validOpacity = Math.min(
      1.0,
      Math.max(0.1, opacity)
    );

    this.updateConfig({
      opacity: validOpacity
    });
  }

  /**
   * Get preferred programming language
   */
  public getLanguage(): string {
    const config = this.loadConfig();

    return config.language || "python";
  }

  /**
   * Set preferred programming language
   */
  public setLanguage(
    language: string
  ): void {
    this.updateConfig({
      language
    });
  }

  /**
   * Test Gemini API key
   *
   * This currently performs a local format check.
   * The actual Gemini request will verify whether
   * the key works when the application processes
   * a request.
   */
  public async testApiKey(
    apiKey: string
  ): Promise<{
    valid: boolean;
    error?: string;
  }> {
    try {
      if (
        apiKey &&
        apiKey.trim().length >= 20
      ) {
        return {
          valid: true
        };
      }

      return {
        valid: false,
        error: "Invalid Gemini API key format."
      };

    } catch (error: any) {
      console.error(
        "Gemini API key test failed:",
        error
      );

      return {
        valid: false,
        error:
          error?.message ||
          "Unknown error validating Gemini API key"
      };
    }
  }
}

// Export singleton instance
export const configHelper =
  new ConfigHelper();

