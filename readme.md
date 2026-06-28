#

## Folder structure 

> Create folder strucutre on raspberry pi running OctoPrint

```
OctoPrint-BedRamp/
  setup.py
  octoprint_bedramp/
    __init__.py
    static/
      js/
        bedramp.js
```

## Install

```bash
cd OctoPrint-BedRamp
~/oprint/bin/pip install -e .
sudo service octoprint restart
```