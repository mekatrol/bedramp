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

        self.injectTemperaturePanel = function () {
            if ($("#bedramp-temperature-panel").length) {
                return;
            }

            var anchor = $("#temperature-table");
            if (!anchor.length) {
                window.setTimeout(self.injectTemperaturePanel, 500);
                return;
            }

            var html = '' +
                '<div id="bedramp-temperature-panel" class="well well-small" style="margin-top: 10px;">' +
                    '<h4>Bed Ramp</h4>' +
                    '<div class="form-inline">' +
                        '<label for="bedramp-temperature-target">Final bed target &deg;C</label> ' +
                        '<input id="bedramp-temperature-target" class="input-small" type="number" min="0" ' +
                            'data-bind="value: target, attr: { step: step }"> ' +
                        '<button class="btn btn-primary" data-bind="click: toggle, text: buttonText"></button> ' +
                        '<span class="muted" data-bind="text: statusText"></span>' +
                    '</div>' +
                    '<p class="muted" style="margin-top: 8px; margin-bottom: 0;">' +
                        'Increases bed target in 5&deg;C steps. Stop only stops ramping.' +
                    '</p>' +
                '</div>';

            anchor.after(html);
            ko.applyBindings(self, document.getElementById("bedramp-temperature-panel"));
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

        self.onStartupComplete = function () {
            self.injectTemperaturePanel();
        };
    }

    OCTOPRINT_VIEWMODELS.push({
        construct: BedRampViewModel,
        dependencies: [],
        elements: []
    });
});
