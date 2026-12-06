{
  "patcher": {
    "fileversion": 1,
    "appversion": {
      "major": 8,
      "minor": 5,
      "revision": 0,
      "architecture": "x64",
      "modernui": 1
    },
    "classnamespace": "box",
    "rect": [
      100,
      100,
      650,
      420
    ],
    "openinpresentation": 1,
    "default_fontsize": 14.0,
    "default_fontface": 0,
    "default_fontname": "Arial",
    "bgcolor": [
      0.055,
      0.065,
      0.085,
      1
    ],
    "boxes": [
      {
        "box": {
          "id": "mi",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            250,
            50,
            22
          ],
          "text": "midiin"
        }
      },
      {
        "box": {
          "id": "live",
          "maxclass": "newobj",
          "patching_rect": [
            140,
            250,
            100,
            22
          ],
          "text": "live.thisdevice"
        }
      },
      {
        "box": {
          "id": "defer",
          "maxclass": "newobj",
          "patching_rect": [
            140,
            285,
            65,
            22
          ],
          "text": "deferlow"
        }
      },
      {
        "box": {
          "id": "init",
          "maxclass": "message",
          "patching_rect": [
            140,
            320,
            45,
            22
          ],
          "text": "init"
        }
      },
      {
        "box": {
          "id": "stage",
          "maxclass": "newobj",
          "patching_rect": [
            280,
            330,
            150,
            22
          ],
          "text": "p Stage_Manager",
          "patcher": {
            "fileversion": 1,
            "appversion": {
              "major": 8,
              "minor": 5,
              "revision": 0,
              "architecture": "x64",
              "modernui": 1
            },
            "classnamespace": "box",
            "rect": [
              100,
              100,
              1060,
              810
            ],
            "openinpresentation": 1,
            "default_fontsize": 14.0,
            "default_fontface": 0,
            "default_fontname": "Arial",
            "bgcolor": [
              0.055,
              0.065,
              0.085,
              1
            ],
            "boxes": [
              {
                "box": {
                  "id": "frame",
                  "maxclass": "panel",
                  "patching_rect": [
                    1100,
                    20,
                    120,
                    60
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    0,
                    0,
                    1060,
                    810
                  ],
                  "varname": "frame",
                  "background": 1,
                  "ignoreclick": 1,
                  "bgcolor": [
                    0,
                    0,
                    0,
                    0
                  ],
                  "bgfillcolor_type": "color",
                  "bgfillcolor_color": [
                    0,
                    0,
                    0,
                    0
                  ],
                  "border": 6,
                  "bordercolor": [
                    1,
                    0.27,
                    0.13,
                    0
                  ],
                  "rounded": 0.0
                }
              },
              {
                "box": {
                  "id": "js",
                  "maxclass": "newobj",
                  "patching_rect": [
                    20,
                    810,
                    180,
                    22
                  ],
                  "text": "js stage_click.js",
                  "saved_object_attributes": {
                    "filename": "stage_click.js",
                    "parameter_enable": 0
                  }
                }
              },
              {
                "box": {
                  "id": "in",
                  "maxclass": "inlet",
                  "patching_rect": [
                    20,
                    770,
                    30,
                    30
                  ]
                }
              },
              {
                "box": {
                  "id": "win",
                  "maxclass": "newobj",
                  "patching_rect": [
                    300,
                    810,
                    80,
                    22
                  ],
                  "text": "thispatcher"
                }
              },
              {
                "box": {
                  "id": "setup",
                  "maxclass": "message",
                  "patching_rect": [
                    300,
                    770,
                    600,
                    22
                  ],
                  "text": "window size 80 80 1140 890, window flags float, window exec, presentation 1"
                }
              },
              {
                "box": {
                  "id": "lb",
                  "maxclass": "newobj",
                  "patching_rect": [
                    300,
                    730,
                    70,
                    22
                  ],
                  "text": "loadbang"
                }
              },
              {
                "box": {
                  "id": "brand",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    18,
                    670,
                    30
                  ],
                  "text": "DEBARULERS  /  STAGE MANAGER",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    18,
                    670,
                    30
                  ],
                  "varname": "brand",
                  "fontsize": 19.0,
                  "textcolor": [
                    0.45,
                    0.85,
                    0.74,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "position",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    64,
                    390,
                    28
                  ],
                  "text": "SETLIST",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    64,
                    390,
                    28
                  ],
                  "varname": "position",
                  "fontsize": 16.0,
                  "textcolor": [
                    0.91,
                    0.94,
                    0.97,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "song",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    98,
                    390,
                    96
                  ],
                  "text": "Connect to Ableton",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    98,
                    390,
                    96
                  ],
                  "varname": "song",
                  "fontsize": 40.0,
                  "textcolor": [
                    0.91,
                    0.94,
                    0.97,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "bpmlabel",
                  "maxclass": "comment",
                  "patching_rect": [
                    430,
                    65,
                    170,
                    28
                  ],
                  "text": "BPM",
                  "presentation": 1,
                  "presentation_rect": [
                    430,
                    65,
                    170,
                    28
                  ],
                  "varname": "bpmlabel",
                  "fontsize": 18.0,
                  "textcolor": [
                    0.45,
                    0.85,
                    0.74,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "bpm",
                  "maxclass": "comment",
                  "patching_rect": [
                    430,
                    98,
                    170,
                    105
                  ],
                  "text": "---",
                  "presentation": 1,
                  "presentation_rect": [
                    430,
                    98,
                    170,
                    105
                  ],
                  "varname": "bpm",
                  "fontsize": 62.0,
                  "textcolor": [
                    0.91,
                    0.94,
                    0.97,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "status",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    207,
                    1000,
                    34
                  ],
                  "text": "Loading...",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    207,
                    1000,
                    34
                  ],
                  "varname": "status",
                  "fontsize": 22.0,
                  "textcolor": [
                    0.98,
                    0.72,
                    0.37,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "nexttitle",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    250,
                    1000,
                    30
                  ],
                  "text": "",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    250,
                    1000,
                    30
                  ],
                  "varname": "nexttitle",
                  "fontsize": 19.0,
                  "textcolor": [
                    0.91,
                    0.94,
                    0.97,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "previous",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    28,
                    304,
                    225,
                    76
                  ],
                  "text": "PREVIOUS",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    304,
                    225,
                    76
                  ],
                  "varname": "previous",
                  "mode": 0,
                  "fontsize": 20.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "previouscmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    325,
                    150,
                    22
                  ],
                  "text": "previous"
                }
              },
              {
                "box": {
                  "id": "stop",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    270,
                    304,
                    225,
                    76
                  ],
                  "text": "STOP",
                  "presentation": 1,
                  "presentation_rect": [
                    270,
                    304,
                    225,
                    76
                  ],
                  "varname": "stop",
                  "mode": 0,
                  "fontsize": 26.0,
                  "bgcolor": [
                    0.59,
                    0.18,
                    0.23,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "stopcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    375,
                    150,
                    22
                  ],
                  "text": "stop"
                }
              },
              {
                "box": {
                  "id": "start",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    512,
                    304,
                    245,
                    76
                  ],
                  "text": "START / RESTART",
                  "presentation": 1,
                  "presentation_rect": [
                    512,
                    304,
                    245,
                    76
                  ],
                  "varname": "start",
                  "mode": 0,
                  "fontsize": 18.0,
                  "bgcolor": [
                    0.16,
                    0.34,
                    0.33,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "startcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    425,
                    150,
                    22
                  ],
                  "text": "start"
                }
              },
              {
                "box": {
                  "id": "next",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    774,
                    304,
                    258,
                    76
                  ],
                  "text": "NEXT",
                  "presentation": 1,
                  "presentation_rect": [
                    774,
                    304,
                    258,
                    76
                  ],
                  "varname": "next",
                  "mode": 0,
                  "fontsize": 26.0,
                  "bgcolor": [
                    0.12,
                    0.44,
                    0.36,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "nextcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    475,
                    150,
                    22
                  ],
                  "text": "next"
                }
              },
              {
                "box": {
                  "id": "page",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    262,
                    1004,
                    25
                  ],
                  "text": "EDIT SETLIST",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    262,
                    1004,
                    25
                  ],
                  "varname": "page",
                  "fontsize": 15.0,
                  "textcolor": [
                    0.91,
                    0.94,
                    0.97,
                    1
                  ],
                  "hidden": 1
                }
              },
              {
                "box": {
                  "id": "list",
                  "maxclass": "jsui",
                  "patching_rect": [
                    28,
                    398,
                    1004,
                    256
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    398,
                    1004,
                    256
                  ],
                  "varname": "list",
                  "filename": "setlist_ui.js",
                  "border": 0,
                  "numinlets": 1,
                  "numoutlets": 1,
                  "outlettype": [
                    ""
                  ],
                  "parameter_enable": 0
                }
              },
              {
                "box": {
                  "id": "trackname",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    669,
                    290,
                    24
                  ],
                  "text": "Click track",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    669,
                    290,
                    24
                  ],
                  "varname": "trackname",
                  "fontsize": 14.0,
                  "textcolor": [
                    0.55,
                    0.63,
                    0.71,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "refresh",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    830,
                    666,
                    202,
                    30
                  ],
                  "text": "REFRESH",
                  "presentation": 1,
                  "presentation_rect": [
                    830,
                    666,
                    202,
                    30
                  ],
                  "varname": "refresh",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "refreshcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1075,
                    150,
                    22
                  ],
                  "text": "refresh"
                }
              },
              {
                "box": {
                  "id": "hint",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    713,
                    740,
                    25
                  ],
                  "text": "ADD SONG appends a song (+name: a part of the shown song), UPDATE CURRENT rewrites it.",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    713,
                    740,
                    25
                  ],
                  "varname": "hint",
                  "fontsize": 14.0,
                  "textcolor": [
                    0.55,
                    0.63,
                    0.71,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "edlabel",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    759,
                    110,
                    25
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    759,
                    110,
                    25
                  ],
                  "varname": "edlabel",
                  "text": "NEW SONG",
                  "fontsize": 14.0,
                  "textcolor": [
                    0.55,
                    0.63,
                    0.71,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "newname",
                  "maxclass": "textedit",
                  "patching_rect": [
                    140,
                    752,
                    250,
                    38
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    140,
                    752,
                    250,
                    38
                  ],
                  "varname": "newname",
                  "text": "",
                  "tag": "text",
                  "keymode": 1,
                  "lines": 1,
                  "fontsize": 18.0,
                  "bgcolor": [
                    0.11,
                    0.13,
                    0.17,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "newbpm",
                  "maxclass": "flonum",
                  "patching_rect": [
                    400,
                    752,
                    100,
                    38
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    400,
                    752,
                    100,
                    38
                  ],
                  "varname": "newbpm",
                  "minimum": 20,
                  "maximum": 999,
                  "format": 6,
                  "fontsize": 18.0,
                  "bgcolor": [
                    0.11,
                    0.13,
                    0.17,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "tap",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    510,
                    752,
                    50,
                    38
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    510,
                    752,
                    50,
                    38
                  ],
                  "varname": "tap",
                  "text": "TAP",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "tapcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1180,
                    150,
                    22
                  ],
                  "text": "tap"
                }
              },
              {
                "box": {
                  "id": "add",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    700,
                    752,
                    160,
                    38
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    700,
                    752,
                    160,
                    38
                  ],
                  "varname": "add",
                  "text": "ADD SONG",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "update",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    872,
                    752,
                    160,
                    38
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    872,
                    752,
                    160,
                    38
                  ],
                  "varname": "update",
                  "text": "UPDATE CURRENT",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "addtrig",
                  "maxclass": "newobj",
                  "patching_rect": [
                    1100,
                    1110,
                    150,
                    22
                  ],
                  "text": "t b b b"
                }
              },
              {
                "box": {
                  "id": "addcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1140,
                    150,
                    22
                  ],
                  "text": "add"
                }
              },
              {
                "box": {
                  "id": "updtrig",
                  "maxclass": "newobj",
                  "patching_rect": [
                    1100,
                    1170,
                    150,
                    22
                  ],
                  "text": "t b b b"
                }
              },
              {
                "box": {
                  "id": "updcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1200,
                    150,
                    22
                  ],
                  "text": "update"
                }
              },
              {
                "box": {
                  "id": "bpmpre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    1100,
                    1230,
                    150,
                    22
                  ],
                  "text": "prepend bpm"
                }
              },
              {
                "box": {
                  "id": "accent",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    570,
                    752,
                    120,
                    38
                  ],
                  "presentation": 1,
                  "presentation_rect": [
                    570,
                    752,
                    120,
                    38
                  ],
                  "varname": "accent",
                  "mode": 1,
                  "text": "ACCENT ON",
                  "texton": "NO ACCENT",
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "bgoncolor": [
                    0.35,
                    0.2,
                    0.2,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "textoncolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "accentpre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    1100,
                    1260,
                    150,
                    22
                  ],
                  "text": "prepend noaccent"
                }
              },
              {
                "box": {
                  "maxclass": "textbutton",
                  "presentation": 1,
                  "mode": 1,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0,
                  "id": "editmode",
                  "text": "EDIT SETLIST",
                  "patching_rect": [
                    330,
                    666,
                    150,
                    30
                  ],
                  "presentation_rect": [
                    330,
                    666,
                    150,
                    30
                  ],
                  "varname": "editmode",
                  "texton": "EDIT ON",
                  "bgoncolor": [
                    1,
                    0.27,
                    0.13,
                    1
                  ],
                  "textoncolor": [
                    1,
                    1,
                    1,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "editpre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    1100,
                    1290,
                    150,
                    22
                  ],
                  "text": "prepend editmode"
                }
              },
              {
                "box": {
                  "maxclass": "textbutton",
                  "presentation": 1,
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0,
                  "id": "moveup",
                  "text": "MOVE UP",
                  "patching_rect": [
                    490,
                    666,
                    105,
                    30
                  ],
                  "presentation_rect": [
                    490,
                    666,
                    105,
                    30
                  ],
                  "varname": "moveup"
                }
              },
              {
                "box": {
                  "id": "moveupcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1320,
                    150,
                    22
                  ],
                  "text": "moveup"
                }
              },
              {
                "box": {
                  "maxclass": "textbutton",
                  "presentation": 1,
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0,
                  "id": "movedown",
                  "text": "MOVE DOWN",
                  "patching_rect": [
                    603,
                    666,
                    110,
                    30
                  ],
                  "presentation_rect": [
                    603,
                    666,
                    110,
                    30
                  ],
                  "varname": "movedown"
                }
              },
              {
                "box": {
                  "id": "movedowncmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1350,
                    150,
                    22
                  ],
                  "text": "movedown"
                }
              },
              {
                "box": {
                  "maxclass": "textbutton",
                  "presentation": 1,
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.35,
                    0.2,
                    0.2,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0,
                  "id": "delete",
                  "text": "DELETE",
                  "patching_rect": [
                    721,
                    666,
                    100,
                    30
                  ],
                  "presentation_rect": [
                    721,
                    666,
                    100,
                    30
                  ],
                  "varname": "delete"
                }
              },
              {
                "box": {
                  "id": "deletecmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1380,
                    150,
                    22
                  ],
                  "text": "remove"
                }
              },
              {
                "box": {
                  "id": "clock",
                  "maxclass": "comment",
                  "patching_rect": [
                    850,
                    18,
                    182,
                    30
                  ],
                  "text": "--:--:--",
                  "presentation": 1,
                  "presentation_rect": [
                    850,
                    18,
                    182,
                    30
                  ],
                  "varname": "clock",
                  "fontsize": 18.0,
                  "textcolor": [
                    0.91,
                    0.94,
                    0.97,
                    1
                  ],
                  "textjustification": 2
                }
              },
              {
                "box": {
                  "id": "timerlabel",
                  "maxclass": "comment",
                  "patching_rect": [
                    612,
                    65,
                    250,
                    28
                  ],
                  "text": "TIMER",
                  "presentation": 1,
                  "presentation_rect": [
                    612,
                    65,
                    250,
                    28
                  ],
                  "varname": "timerlabel",
                  "fontsize": 18.0,
                  "textcolor": [
                    0.45,
                    0.85,
                    0.74,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "timer",
                  "maxclass": "comment",
                  "patching_rect": [
                    612,
                    98,
                    250,
                    105
                  ],
                  "text": "00:00:00",
                  "presentation": 1,
                  "presentation_rect": [
                    612,
                    98,
                    250,
                    105
                  ],
                  "varname": "timer",
                  "fontsize": 58.0,
                  "textcolor": [
                    0.55,
                    0.63,
                    0.71,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "timerstart",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    872,
                    98,
                    160,
                    46
                  ],
                  "text": "START",
                  "presentation": 1,
                  "presentation_rect": [
                    872,
                    98,
                    160,
                    46
                  ],
                  "varname": "timerstart",
                  "mode": 0,
                  "fontsize": 15.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "timerreset",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    872,
                    150,
                    160,
                    34
                  ],
                  "text": "RESET",
                  "presentation": 1,
                  "presentation_rect": [
                    872,
                    150,
                    160,
                    34
                  ],
                  "varname": "timerreset",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "timerstartcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1210,
                    150,
                    22
                  ],
                  "text": "timertoggle"
                }
              },
              {
                "box": {
                  "id": "timerresetcmd",
                  "maxclass": "message",
                  "patching_rect": [
                    1100,
                    1210,
                    150,
                    22
                  ],
                  "text": "timerreset"
                }
              },
              {
                "box": {
                  "id": "keyin",
                  "maxclass": "newobj",
                  "patching_rect": [
                    20,
                    1420,
                    40,
                    22
                  ],
                  "text": "key",
                  "numinlets": 0,
                  "numoutlets": 4,
                  "outlettype": [
                    "int",
                    "int",
                    "int",
                    "int"
                  ]
                }
              },
              {
                "box": {
                  "id": "keyactive",
                  "maxclass": "newobj",
                  "patching_rect": [
                    80,
                    1420,
                    50,
                    22
                  ],
                  "text": "active",
                  "numinlets": 0,
                  "numoutlets": 1,
                  "outlettype": [
                    "int"
                  ]
                }
              },
              {
                "box": {
                  "id": "keygate",
                  "maxclass": "newobj",
                  "patching_rect": [
                    20,
                    1460,
                    60,
                    22
                  ],
                  "text": "gate 1",
                  "numinlets": 2,
                  "numoutlets": 1,
                  "outlettype": [
                    ""
                  ]
                }
              },
              {
                "box": {
                  "id": "keypre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    20,
                    1500,
                    90,
                    22
                  ],
                  "text": "prepend key"
                }
              },
              {
                "box": {
                  "id": "typedpre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    140,
                    1500,
                    110,
                    22
                  ],
                  "text": "prepend typing"
                }
              },
              {
                "box": {
                  "id": "keyshint",
                  "maxclass": "comment",
                  "patching_rect": [
                    28,
                    790,
                    1004,
                    20
                  ],
                  "text": "Keys (panel window in front):  ← → or Page Up / Down previous / next  ·  Space start / stop  ·  Home first song  ·  Esc stop.  In edit mode they move the selection.",
                  "presentation": 1,
                  "presentation_rect": [
                    28,
                    790,
                    1004,
                    20
                  ],
                  "varname": "keyshint",
                  "fontsize": 12.0,
                  "textcolor": [
                    0.55,
                    0.63,
                    0.71,
                    1
                  ]
                }
              },
              {
                "box": {
                  "id": "exportbtn",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    780,
                    710,
                    120,
                    30
                  ],
                  "text": "EXPORT YAML",
                  "presentation": 1,
                  "presentation_rect": [
                    780,
                    710,
                    120,
                    30
                  ],
                  "varname": "exportbtn",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "importbtn",
                  "maxclass": "textbutton",
                  "patching_rect": [
                    912,
                    710,
                    120,
                    30
                  ],
                  "text": "IMPORT YAML",
                  "presentation": 1,
                  "presentation_rect": [
                    912,
                    710,
                    120,
                    30
                  ],
                  "varname": "importbtn",
                  "mode": 0,
                  "fontsize": 13.0,
                  "bgcolor": [
                    0.16,
                    0.2,
                    0.27,
                    1
                  ],
                  "textcolor": [
                    1,
                    1,
                    1,
                    1
                  ],
                  "rounded": 10.0
                }
              },
              {
                "box": {
                  "id": "exportclick",
                  "maxclass": "message",
                  "patching_rect": [
                    20,
                    1540,
                    40,
                    22
                  ],
                  "text": "bang"
                }
              },
              {
                "box": {
                  "id": "savedlg",
                  "maxclass": "newobj",
                  "patching_rect": [
                    70,
                    1540,
                    80,
                    22
                  ],
                  "text": "savedialog"
                }
              },
              {
                "box": {
                  "id": "exportpre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    160,
                    1540,
                    120,
                    22
                  ],
                  "text": "prepend exportfile"
                }
              },
              {
                "box": {
                  "id": "importclick",
                  "maxclass": "message",
                  "patching_rect": [
                    20,
                    1580,
                    40,
                    22
                  ],
                  "text": "bang"
                }
              },
              {
                "box": {
                  "id": "opendlg",
                  "maxclass": "newobj",
                  "patching_rect": [
                    70,
                    1580,
                    80,
                    22
                  ],
                  "text": "opendialog"
                }
              },
              {
                "box": {
                  "id": "importpre",
                  "maxclass": "newobj",
                  "patching_rect": [
                    160,
                    1580,
                    120,
                    22
                  ],
                  "text": "prepend importfile"
                }
              }
            ],
            "lines": [
              {
                "patchline": {
                  "source": [
                    "in",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "lb",
                    0
                  ],
                  "destination": [
                    "setup",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "setup",
                    0
                  ],
                  "destination": [
                    "win",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "previous",
                    0
                  ],
                  "destination": [
                    "previouscmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "previouscmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "stop",
                    0
                  ],
                  "destination": [
                    "stopcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "stopcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "start",
                    0
                  ],
                  "destination": [
                    "startcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "startcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "next",
                    0
                  ],
                  "destination": [
                    "nextcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "nextcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "refresh",
                    0
                  ],
                  "destination": [
                    "refreshcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "refreshcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "add",
                    0
                  ],
                  "destination": [
                    "addtrig",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "addtrig",
                    2
                  ],
                  "destination": [
                    "newname",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "addtrig",
                    1
                  ],
                  "destination": [
                    "newbpm",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "addtrig",
                    0
                  ],
                  "destination": [
                    "addcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "addcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "update",
                    0
                  ],
                  "destination": [
                    "updtrig",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "updtrig",
                    2
                  ],
                  "destination": [
                    "newname",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "updtrig",
                    1
                  ],
                  "destination": [
                    "newbpm",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "updtrig",
                    0
                  ],
                  "destination": [
                    "updcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "updcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "newname",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "newbpm",
                    0
                  ],
                  "destination": [
                    "bpmpre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "bpmpre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "accent",
                    0
                  ],
                  "destination": [
                    "accentpre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "accentpre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "editmode",
                    0
                  ],
                  "destination": [
                    "editpre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "editpre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "moveup",
                    0
                  ],
                  "destination": [
                    "moveupcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "moveupcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "movedown",
                    0
                  ],
                  "destination": [
                    "movedowncmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "movedowncmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "delete",
                    0
                  ],
                  "destination": [
                    "deletecmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "deletecmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "list",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "tap",
                    0
                  ],
                  "destination": [
                    "tapcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "tapcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "timerstart",
                    0
                  ],
                  "destination": [
                    "timerstartcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "timerstartcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "timerreset",
                    0
                  ],
                  "destination": [
                    "timerresetcmd",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "timerresetcmd",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "keyactive",
                    0
                  ],
                  "destination": [
                    "keygate",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "keyin",
                    0
                  ],
                  "destination": [
                    "keygate",
                    1
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "keygate",
                    0
                  ],
                  "destination": [
                    "keypre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "keypre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "newname",
                    1
                  ],
                  "destination": [
                    "typedpre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "typedpre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "exportbtn",
                    0
                  ],
                  "destination": [
                    "exportclick",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "exportclick",
                    0
                  ],
                  "destination": [
                    "savedlg",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "savedlg",
                    0
                  ],
                  "destination": [
                    "exportpre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "exportpre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "importbtn",
                    0
                  ],
                  "destination": [
                    "importclick",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "importclick",
                    0
                  ],
                  "destination": [
                    "opendlg",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "opendlg",
                    0
                  ],
                  "destination": [
                    "importpre",
                    0
                  ]
                }
              },
              {
                "patchline": {
                  "source": [
                    "importpre",
                    0
                  ],
                  "destination": [
                    "js",
                    0
                  ]
                }
              }
            ]
          }
        }
      },
      {
        "box": {
          "id": "title",
          "maxclass": "comment",
          "patching_rect": [
            16,
            10,
            450,
            26
          ],
          "text": "DEBARULERS / STAGE MANAGER",
          "presentation": 1,
          "presentation_rect": [
            16,
            10,
            450,
            26
          ],
          "fontsize": 19.0,
          "textcolor": [
            0.45,
            0.85,
            0.74,
            1
          ]
        }
      },
      {
        "box": {
          "id": "info",
          "maxclass": "comment",
          "patching_rect": [
            16,
            45,
            450,
            34
          ],
          "text": "Instrument of the click MIDI track: C1 = accent, other notes = beat.",
          "presentation": 1,
          "presentation_rect": [
            16,
            45,
            450,
            34
          ],
          "fontsize": 14.0,
          "textcolor": [
            0.91,
            0.94,
            0.97,
            1
          ]
        }
      },
      {
        "box": {
          "id": "open",
          "maxclass": "textbutton",
          "patching_rect": [
            16,
            89,
            330,
            54
          ],
          "text": "OPEN PANEL",
          "presentation": 1,
          "presentation_rect": [
            16,
            89,
            330,
            54
          ],
          "fontsize": 22.0,
          "bgcolor": [
            0.12,
            0.44,
            0.36,
            1
          ],
          "textcolor": [
            1,
            1,
            1,
            1
          ]
        }
      },
      {
        "box": {
          "id": "openmsg",
          "maxclass": "message",
          "patching_rect": [
            280,
            250,
            50,
            22
          ],
          "text": "open"
        }
      },
      {
        "box": {
          "id": "pc",
          "maxclass": "newobj",
          "patching_rect": [
            280,
            285,
            65,
            22
          ],
          "text": "pcontrol"
        }
      },
      {
        "box": {
          "id": "mparse",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            460,
            220,
            22
          ],
          "text": "midiparse"
        }
      },
      {
        "box": {
          "id": "strip",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            490,
            220,
            22
          ],
          "text": "stripnote"
        }
      },
      {
        "box": {
          "id": "sel36",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            520,
            220,
            22
          ],
          "text": "sel 36"
        }
      },
      {
        "box": {
          "id": "out",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            710,
            200,
            22
          ],
          "text": "plugout~"
        }
      },
      {
        "box": {
          "id": "trigA",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            550,
            200,
            22
          ],
          "text": "t b b"
        }
      },
      {
        "box": {
          "id": "envA",
          "maxclass": "message",
          "patching_rect": [
            30,
            580,
            50,
            22
          ],
          "text": "1, 0 60"
        }
      },
      {
        "box": {
          "id": "phA",
          "maxclass": "message",
          "patching_rect": [
            100,
            580,
            50,
            22
          ],
          "text": "0"
        }
      },
      {
        "box": {
          "id": "lineA",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            610,
            200,
            22
          ],
          "text": "line~"
        }
      },
      {
        "box": {
          "id": "shapeA",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            640,
            200,
            22
          ],
          "text": "*~"
        }
      },
      {
        "box": {
          "id": "oscA",
          "maxclass": "newobj",
          "patching_rect": [
            180,
            640,
            200,
            22
          ],
          "text": "cycle~ 1760"
        }
      },
      {
        "box": {
          "id": "ampA",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            670,
            200,
            22
          ],
          "text": "*~"
        }
      },
      {
        "box": {
          "id": "trigB",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            550,
            200,
            22
          ],
          "text": "t b b"
        }
      },
      {
        "box": {
          "id": "envB",
          "maxclass": "message",
          "patching_rect": [
            330,
            580,
            50,
            22
          ],
          "text": "1, 0 60"
        }
      },
      {
        "box": {
          "id": "phB",
          "maxclass": "message",
          "patching_rect": [
            400,
            580,
            50,
            22
          ],
          "text": "0"
        }
      },
      {
        "box": {
          "id": "lineB",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            610,
            200,
            22
          ],
          "text": "line~"
        }
      },
      {
        "box": {
          "id": "shapeB",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            640,
            200,
            22
          ],
          "text": "*~"
        }
      },
      {
        "box": {
          "id": "oscB",
          "maxclass": "newobj",
          "patching_rect": [
            480,
            640,
            200,
            22
          ],
          "text": "cycle~ 1320"
        }
      },
      {
        "box": {
          "id": "ampB",
          "maxclass": "newobj",
          "patching_rect": [
            330,
            670,
            200,
            22
          ],
          "text": "*~"
        }
      },
      {
        "box": {
          "id": "sqA",
          "maxclass": "newobj",
          "patching_rect": [
            90,
            640,
            40,
            22
          ],
          "text": "*~"
        }
      },
      {
        "box": {
          "id": "sqB",
          "maxclass": "newobj",
          "patching_rect": [
            390,
            640,
            40,
            22
          ],
          "text": "*~"
        }
      },
      {
        "box": {
          "id": "accentlabel",
          "maxclass": "comment",
          "patching_rect": [
            356,
            89,
            110,
            20
          ],
          "presentation": 1,
          "presentation_rect": [
            356,
            89,
            110,
            20
          ],
          "text": "ACCENT 1",
          "fontsize": 12.0,
          "textcolor": [
            0.55,
            0.63,
            0.71,
            1
          ]
        }
      },
      {
        "box": {
          "id": "gaccent",
          "maxclass": "live.toggle",
          "patching_rect": [
            356,
            112,
            30,
            30
          ],
          "presentation": 1,
          "presentation_rect": [
            356,
            112,
            30,
            30
          ],
          "varname": "Accent",
          "parameter_enable": 1,
          "saved_attribute_attributes": {
            "valueof": {
              "parameter_longname": "Accent",
              "parameter_shortname": "Accent",
              "parameter_type": 2,
              "parameter_mmax": 1,
              "parameter_enum": [
                "off",
                "on"
              ],
              "parameter_initial": [
                1
              ],
              "parameter_initial_enable": 1
            }
          }
        }
      },
      {
        "box": {
          "id": "gsel",
          "maxclass": "newobj",
          "patching_rect": [
            260,
            520,
            50,
            22
          ],
          "text": "!- 2"
        }
      },
      {
        "box": {
          "id": "ggate",
          "maxclass": "newobj",
          "patching_rect": [
            30,
            520,
            60,
            22
          ],
          "text": "gate 2 1"
        }
      }
    ],
    "lines": [
      {
        "patchline": {
          "source": [
            "live",
            0
          ],
          "destination": [
            "defer",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "defer",
            0
          ],
          "destination": [
            "init",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "init",
            0
          ],
          "destination": [
            "stage",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "open",
            0
          ],
          "destination": [
            "openmsg",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "openmsg",
            0
          ],
          "destination": [
            "pc",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "pc",
            0
          ],
          "destination": [
            "stage",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mi",
            0
          ],
          "destination": [
            "mparse",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "mparse",
            0
          ],
          "destination": [
            "strip",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "strip",
            0
          ],
          "destination": [
            "sel36",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trigA",
            1
          ],
          "destination": [
            "phA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trigA",
            0
          ],
          "destination": [
            "envA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "phA",
            0
          ],
          "destination": [
            "oscA",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "envA",
            0
          ],
          "destination": [
            "lineA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "oscA",
            0
          ],
          "destination": [
            "ampA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ampA",
            0
          ],
          "destination": [
            "out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ampA",
            0
          ],
          "destination": [
            "out",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sel36",
            1
          ],
          "destination": [
            "trigB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trigB",
            1
          ],
          "destination": [
            "phB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "trigB",
            0
          ],
          "destination": [
            "envB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "phB",
            0
          ],
          "destination": [
            "oscB",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "envB",
            0
          ],
          "destination": [
            "lineB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "oscB",
            0
          ],
          "destination": [
            "ampB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ampB",
            0
          ],
          "destination": [
            "out",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ampB",
            0
          ],
          "destination": [
            "out",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lineA",
            0
          ],
          "destination": [
            "shapeA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lineA",
            0
          ],
          "destination": [
            "shapeA",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "shapeA",
            0
          ],
          "destination": [
            "sqA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "shapeA",
            0
          ],
          "destination": [
            "sqA",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sqA",
            0
          ],
          "destination": [
            "ampA",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lineB",
            0
          ],
          "destination": [
            "shapeB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "lineB",
            0
          ],
          "destination": [
            "shapeB",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "shapeB",
            0
          ],
          "destination": [
            "sqB",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "shapeB",
            0
          ],
          "destination": [
            "sqB",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sqB",
            0
          ],
          "destination": [
            "ampB",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "gaccent",
            0
          ],
          "destination": [
            "gsel",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "gsel",
            0
          ],
          "destination": [
            "ggate",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "sel36",
            0
          ],
          "destination": [
            "ggate",
            1
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ggate",
            0
          ],
          "destination": [
            "trigA",
            0
          ]
        }
      },
      {
        "patchline": {
          "source": [
            "ggate",
            1
          ],
          "destination": [
            "trigB",
            0
          ]
        }
      }
    ],
    "description": "Debarulers Stage Manager: stage controller for Ableton Live 11/12. Source patch for a Max MIDI Effect."
  }
}