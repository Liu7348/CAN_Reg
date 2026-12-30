# CAN-Reg

**Verifying Candidate Poses by Surface Normal Diversity in Low-Overlap Registration**

刘嘉俊

[Core implementation](canreg.py) · [Video (28 s)](media/can-reg.mp4) · [Benchmark results](media/results.csv)

[![Two views of the Red Kitchen scan pair, scored by Coverage and Graph](media/poster.jpg)](media/can-reg.mp4)

A wrong pose can bring more points close to the target than the correct pose. CAN-Reg rebuilds correspondences in both directions and checks which directions the matching surfaces constrain.

### 3DLoMatch · 1,781 pairs

| Local solver | FPFH recall | FCGF recall |
| --- | ---: | ---: |
| DualReg | 41.55% | 60.25% |
| Coverage | 46.10% | 62.94% |
| Graph | 47.73% | 64.40% |
| CAN-Reg | **48.29%** | **64.80%** |

The film and comparison slider show Coverage and Graph. The full pipeline also checks complementary proposals. On identical Graph candidates, switching from trace to the determinant added 21 and 20 successes. Gains varied on ETH3D. The local benchmarks informed development.

### Core implementation

[canreg.py](canreg.py) implements bidirectional verification and the pose replacement decision in Python. Run the included example with NumPy and SciPy.

```sh
python canreg.py
```

Three orthogonal unit normals score 1.0. Three parallel normals score 0.0. Inputs are voxel centroids, unit normals and a candidate rigid transform. Spatial support values must be supplied separately. This compact example excludes feature extraction, pose generation and refinement.

### Project page

Open `index.html` locally or serve the directory as a static site. All media and fonts are bundled. The rendered scan pairs come from 3DLoMatch (Huang et al., PREDATOR, CVPR 2021) and 3DMatch (Zeng et al., CVPR 2017). Font licenses are included in `media/`.
