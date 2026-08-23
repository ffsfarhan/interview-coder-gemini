import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { useToast } from "../../contexts/toast";

type AIModel = {
  id: string;
  name: string;
  description: string;
};

type ModelCategory = {
  key: "extractionModel" | "solutionModel" | "debuggingModel";
  title: string;
  description: string;
  models: AIModel[];
};

const geminiModels: AIModel[] = [
  {
    id: "gemini-3.6-flash",
    name: "Gemini 1.5 Pro",
    description: "Best overall performance",
  },
  {
    id: "gemini-3.6-flash",
    name: "Gemini 2.0 Flash",
    description: "Faster and more cost-effective",
  },
];

const modelCategories: ModelCategory[] = [
  {
    key: "extractionModel",
    title: "Problem Extraction",
    description:
      "Model used to analyze screenshots and extract problem details",
    models: geminiModels,
  },
  {
    key: "solutionModel",
    title: "Solution Generation",
    description:
      "Model used to generate coding solutions",
    models: geminiModels,
  },
  {
    key: "debuggingModel",
    title: "Debugging",
    description:
      "Model used to debug and improve solutions",
    models: geminiModels,
  },
];

interface SettingsDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SettingsDialog({
  open: externalOpen,
  onOpenChange,
}: SettingsDialogProps) {
  const [open, setOpen] = useState(externalOpen || false);

  const [apiKey, setApiKey] = useState("");

  const [extractionModel, setExtractionModel] =
    useState("gemini-3.6-flash");

  const [solutionModel, setSolutionModel] =
    useState("gemini-3.6-flash");

  const [debuggingModel, setDebuggingModel] =
    useState("gemini-3.6-flash");

  const [isLoading, setIsLoading] =
    useState(false);

  const { showToast } = useToast();

  // Sync with external open state
  useEffect(() => {
    if (externalOpen !== undefined) {
      setOpen(externalOpen);
    }
  }, [externalOpen]);

  // Handle open state changes
  const handleOpenChange = (newOpen: boolean) => {
    setOpen(newOpen);

    if (
      onOpenChange &&
      newOpen !== externalOpen
    ) {
      onOpenChange(newOpen);
    }
  };

  // Load current configuration
  useEffect(() => {
    if (!open) return;

    setIsLoading(true);

    interface Config {
      apiKey?: string;
      extractionModel?: string;
      solutionModel?: string;
      debuggingModel?: string;
    }

    window.electronAPI
      .getConfig()
      .then((config: Config) => {
        setApiKey(config.apiKey || "");

        setExtractionModel(
          config.extractionModel ||
            "gemini-3.6-flash"
        );

        setSolutionModel(
          config.solutionModel ||
            "gemini-3.6-flash"
        );

        setDebuggingModel(
          config.debuggingModel ||
            "gemini-3.6-flash"
        );
      })
      .catch((error: unknown) => {
        console.error(
          "Failed to load config:",
          error
        );

        showToast(
          "Error",
          "Failed to load settings",
          "error"
        );
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [open, showToast]);

  // Save Gemini configuration
  const handleSave = async () => {
    if (!apiKey.trim()) {
      showToast(
        "Error",
        "Please enter your Gemini API key",
        "error"
      );
      return;
    }

    setIsLoading(true);

    try {
      const result =
        await window.electronAPI.updateConfig({
          apiKey: apiKey.trim(),
          extractionModel,
          solutionModel,
          debuggingModel,
        });

      if (result) {
        showToast(
          "Success",
          "Gemini settings saved successfully",
          "success"
        );

        handleOpenChange(false);

        // Reload the application so ProcessingHelper
        // initializes with the new Gemini key.
        setTimeout(() => {
          window.location.reload();
        }, 1500);
      }
    } catch (error) {
      console.error(
        "Failed to save settings:",
        error
      );

      showToast(
        "Error",
        "Failed to save settings",
        "error"
      );
    } finally {
      setIsLoading(false);
    }
  };

  const maskApiKey = (key: string) => {
    if (!key || key.length < 10) {
      return "";
    }

    return `${key.substring(
      0,
      4
    )}...${key.substring(
      key.length - 4
    )}`;
  };

  const openExternalLink = (url: string) => {
    window.electronAPI.openLink(url);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
    >
      <DialogContent
        className="sm:max-w-md bg-black border border-white/10 text-white settings-dialog"
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform:
            "translate(-50%, -50%)",
          width: "min(450px, 90vw)",
          height: "auto",
          minHeight: "400px",
          maxHeight: "90vh",
          overflowY: "auto",
          zIndex: 9999,
          margin: 0,
          padding: "20px",
          transition:
            "opacity 0.25s ease, transform 0.25s ease",
          animation:
            "fadeIn 0.25s ease forwards",
          opacity: 0.98,
        }}
      >
        <DialogHeader>
          <DialogTitle>
            Gemini API Settings
          </DialogTitle>

          <DialogDescription className="text-white/70">
            Configure your Google Gemini API
            key and model preferences.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">

          {/* Gemini API Key */}
          <div className="space-y-2">
            <label
              className="text-sm font-medium text-white"
              htmlFor="apiKey"
            >
              Gemini API Key
            </label>

            <Input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) =>
                setApiKey(e.target.value)
              }
              placeholder="Enter your Gemini API key"
              className="bg-black/50 border-white/10 text-white"
            />

            {apiKey && (
              <p className="text-xs text-white/50">
                Current:{" "}
                {maskApiKey(apiKey)}
              </p>
            )}

            <p className="text-xs text-white/50">
              Your API key is stored locally and
              used only for Gemini API requests.
            </p>

            <div className="mt-2 p-2 rounded-md bg-white/5 border border-white/10">
              <p className="text-xs text-white/80 mb-1">
                Don't have a Gemini API key?
              </p>

              <p className="text-xs text-white/60 mb-1">
                1. Open{" "}
                <button
                  onClick={() =>
                    openExternalLink(
                      "https://aistudio.google.com/"
                    )
                  }
                  className="text-blue-400 hover:underline cursor-pointer"
                >
                  Google AI Studio
                </button>
              </p>

              <p className="text-xs text-white/60 mb-1">
                2. Go to the API Keys section
              </p>

              <p className="text-xs text-white/60">
                3. Create a new API key and
                paste it here
              </p>
            </div>
          </div>

          {/* Keyboard Shortcuts */}
          <div className="space-y-2 mt-4">
            <label className="text-sm font-medium text-white mb-2 block">
              Keyboard Shortcuts
            </label>

            <div className="bg-black/30 border border-white/10 rounded-lg p-3">
              <div className="grid grid-cols-2 gap-y-2 text-xs">

                <div className="text-white/70">
                  Toggle Visibility
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+B / Cmd+B
                </div>

                <div className="text-white/70">
                  Take Screenshot
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+H / Cmd+H
                </div>

                <div className="text-white/70">
                  Process Screenshots
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+Enter / Cmd+Enter
                </div>

                <div className="text-white/70">
                  Delete Last Screenshot
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+L / Cmd+L
                </div>

                <div className="text-white/70">
                  Reset View
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+R / Cmd+R
                </div>

                <div className="text-white/70">
                  Quit Application
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+Q / Cmd+Q
                </div>

                <div className="text-white/70">
                  Move Window
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+Arrow Keys
                </div>

                <div className="text-white/70">
                  Decrease Opacity
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+[ / Cmd+[
                </div>

                <div className="text-white/70">
                  Increase Opacity
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+] / Cmd+]
                </div>

                <div className="text-white/70">
                  Zoom Out
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+- / Cmd+-
                </div>

                <div className="text-white/70">
                  Reset Zoom
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+0 / Cmd+0
                </div>

                <div className="text-white/70">
                  Zoom In
                </div>
                <div className="text-white/90 font-mono">
                  Ctrl+= / Cmd+=
                </div>

              </div>
            </div>
          </div>

          {/* Gemini Model Selection */}
          <div className="space-y-4 mt-4">
            <label className="text-sm font-medium text-white">
              Gemini Model Selection
            </label>

            <p className="text-xs text-white/60 -mt-3 mb-2">
              Select which Gemini model to use
              for each stage.
            </p>

            {modelCategories.map(
              (category) => {
                const currentValue =
                  category.key ===
                  "extractionModel"
                    ? extractionModel
                    : category.key ===
                      "solutionModel"
                    ? solutionModel
                    : debuggingModel;

                const setValue =
                  category.key ===
                  "extractionModel"
                    ? setExtractionModel
                    : category.key ===
                      "solutionModel"
                    ? setSolutionModel
                    : setDebuggingModel;

                return (
                  <div
                    key={category.key}
                    className="mb-4"
                  >
                    <label className="text-sm font-medium text-white mb-1 block">
                      {category.title}
                    </label>

                    <p className="text-xs text-white/60 mb-2">
                      {category.description}
                    </p>

                    <div className="space-y-2">
                      {category.models.map(
                        (model) => (
                          <div
                            key={model.id}
                            className={`p-2 rounded-lg cursor-pointer transition-colors ${
                              currentValue ===
                              model.id
                                ? "bg-white/10 border border-white/20"
                                : "bg-black/30 border border-white/5 hover:bg-white/5"
                            }`}
                            onClick={() =>
                              setValue(
                                model.id
                              )
                            }
                          >
                            <div className="flex items-center gap-2">
                              <div
                                className={`w-3 h-3 rounded-full ${
                                  currentValue ===
                                  model.id
                                    ? "bg-white"
                                    : "bg-white/20"
                                }`}
                              />

                              <div>
                                <p className="font-medium text-white text-xs">
                                  {model.name}
                                </p>

                                <p className="text-xs text-white/60">
                                  {model.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>

        <DialogFooter className="flex justify-between sm:justify-between">
          <Button
            variant="outline"
            onClick={() =>
              handleOpenChange(false)
            }
            className="border-white/10 hover:bg-white/5 text-white"
          >
            Cancel
          </Button>

          <Button
            className="px-4 py-3 bg-white text-black rounded-xl font-medium hover:bg-white/90 transition-colors"
            onClick={handleSave}
            disabled={
              isLoading ||
              !apiKey.trim()
            }
          >
            {isLoading
              ? "Saving..."
              : "Save Settings"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

