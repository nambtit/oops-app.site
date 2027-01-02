cask "oops" do
  version "0.5.0"
  sha256 "9fb080ff272bf18da854e1e9d27f536949aecc002cf74ae99b6f56f42d0e5caa"

  url "https://github.com/nambtit/oops-app.site/releases/download/v#{version}/oops-#{version}.dmg"
  name "oops"
  desc "Menu bar utilities for clipboard history, key remapping and keeping awake"
  homepage "https://nambtit.github.io/oops-app.site/"

  depends_on arch: :arm64
  depends_on macos: :sequoia

  app "oops.app"

  # Stops the keyboard helper and clears the key mappings oops set (another tool's stay). Done with system
  # tools, not the app's own --uninstall: running the un-notarized app's binary from a script makes Gatekeeper
  # prompt and kill it.
  uninstall quit:   "dev.oops.app",
            script: {
              executable: "/bin/sh",
              args:       [
                "-c",
                <<~SH,
                  launchctl bootout "gui/$(id -u)/dev.oops.app.keyboard" 2>/dev/null
                  if [ "$(defaults read dev.oops.app keyboard.agent.ownsKeyMapping 2>/dev/null)" = 1 ]; then
                    hidutil property --set '{"UserKeyMapping":[]}' >/dev/null
                    defaults write dev.oops.app keyboard.agent.ownsKeyMapping -bool false
                  fi
                  exit 0
                SH
              ],
            }

  zap trash: [
    "~/Library/Application Support/tools-oops",
    "~/Library/Preferences/dev.oops.app.plist",
  ]

  caveats <<~EOS
    oops asks for Accessibility access on first use (pasting from clipboard
    history and key remapping). Grant it in System Settings > Privacy &
    Security > Accessibility.

    After an upgrade, open oops once to restart its keyboard helper.
  EOS
end
