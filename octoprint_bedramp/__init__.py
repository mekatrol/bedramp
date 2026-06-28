import threading
import time

import octoprint.plugin
from flask import jsonify


class BedRampPlugin(
    octoprint.plugin.StartupPlugin,
    octoprint.plugin.AssetPlugin,
    octoprint.plugin.TemplatePlugin,
    octoprint.plugin.SimpleApiPlugin,
):
    def __init__(self):
        self._running = False
        self._target = None
        self._step = 5
        self._thread = None
        self._lock = threading.Lock()

    def get_assets(self):
        return {
            "js": ["js/bedramp.js"]
        }

    def get_template_configs(self):
        return [
            {
                "type": "tab",
                "name": "Bed Ramp",
                "template": "bedramp_tab.jinja2",
            }
        ]

    def is_api_adminonly(self):
        return True

    def get_api_commands(self):
        return {
            "start": ["target"],
            "stop": [],
            "status": [],
        }

    def on_api_command(self, command, data):
        if command == "start":
            target = float(data["target"])
            self._start_ramp(target)
            return

        if command == "stop":
            self._stop_ramp()
            return

    def on_api_get(self, request):
        return jsonify(
            running=self._running,
            target=self._target,
            step=self._step,
        )

    def _start_ramp(self, target):
        with self._lock:
            self._running = False

        time.sleep(0.2)

        with self._lock:
            self._running = True
            self._target = target
            self._thread = threading.Thread(
                target=self._ramp_worker,
                daemon=True
            )
            self._thread.start()

    def _stop_ramp(self):
        with self._lock:
            self._running = False

    def _ramp_worker(self):
        tolerance = 0.5

        while True:
            with self._lock:
                if not self._running:
                    return
                final_target = self._target

            temps = self._printer.get_current_temperatures()
            bed = temps.get("bed", {})
            actual = bed.get("actual")

            if actual is None:
                time.sleep(2)
                continue

            next_target = min(
                final_target,
                (int(actual / self._step) + 1) * self._step
            )

            self._printer.set_temperature("bed", next_target)
            self._logger.info("BedRamp set bed target to %.1f", next_target)

            while True:
                with self._lock:
                    if not self._running:
                        return

                temps = self._printer.get_current_temperatures()
                actual = temps.get("bed", {}).get("actual")

                if actual is not None and actual >= next_target - tolerance:
                    break

                time.sleep(2)

            if next_target >= final_target:
                with self._lock:
                    self._running = False
                return


__plugin_name__ = "Bed Ramp"
__plugin_pythoncompat__ = ">=3,<4"
__plugin_implementation__ = BedRampPlugin()
