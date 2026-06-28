$(function () {
    function BedRampViewModel(parameters) {
        var self = this;

        self.target = ko.observable(60);
        self.running = ko.observable(false);
        self.step = ko.observable(5);

        self.buttonText = ko.pureComputed(function () {
            return self.running() ? "Stop" : "Go";
        });

        self.statusText = ko.pureComputed(function () {
            return self.running()
                ? "Ramping to " + self.target() + " C"
                : "Idle";
        });

        self.requestData = function () {
            OctoPrint.simpleApiGet("bedramp").done(function (data) {
                self.running(data.running);
                self.step(data.step || 5);

                if (data.target !== null) {
                    self.target(data.target);
                }
            });
        };

        self.toggle = function () {
            if (self.running()) {
                OctoPrint.simpleApiCommand("bedramp", "stop")
                    .done(function () {
                        self.running(false);
                    });
            } else {
                OctoPrint.simpleApiCommand("bedramp", "start", {
                    target: Number(self.target())
                }).done(function () {
                    self.running(true);
                });
            }
        };

        self.onBeforeBinding = function () {
            self.requestData();
        };
    }

    OCTOPRINT_VIEWMODELS.push({
        construct: BedRampViewModel,
        dependencies: [],
        elements: ["#tab_plugin_bedramp"]
    });
});
