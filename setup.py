from setuptools import setup

setup(
    name="OctoPrint-BedRamp",
    version="0.1.0",
    packages=["octoprint_bedramp"],
    include_package_data=True,
    package_data={
        "octoprint_bedramp": [
            "static/js/*.js",
            "templates/*.jinja2",
        ],
    },
    install_requires=["OctoPrint"],
    entry_points={
        "octoprint.plugin": [
            "bedramp = octoprint_bedramp"
        ]
    },
)
