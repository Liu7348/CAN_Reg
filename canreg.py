"""CAN-Reg | 刘嘉俊 | Reference implementation of pose verification.
Run python canreg.py for a small numerical example. Requires NumPy and SciPy.
X, Y are N x 3 and M x 3 voxel centroids in metres. U, V are corresponding
unit normals (NaN rows denote unavailable normals). R, t map X into Y.
The input clouds must already be voxelized at the given width s.
"""
import numpy as np
from scipy.spatial import cKDTree


def directional(X, U, Y, V, R, t, s):
    """Rebuild matches before scoring each candidate."""
    if not s > 0:
        raise ValueError("s must be positive")
    valid = np.isfinite(U).all(axis=1)
    if not valid.any() or len(Y) == 0:
        return 0.0
    # Match to the closest centroid first, then check its normal.
    d, j = cKDTree(Y).query(X[valid] @ R.T + t)
    keep = (d < s) & np.isfinite(V[j]).all(axis=1)
    u = U[valid][keep] @ R.T
    v = V[j[keep]]
    cosine = np.sum(u * v, axis=1)
    w = (1 - (d[keep] / s)**2) * cosine**2
    H = (v.T * w) @ v / valid.sum()
    return 3 * np.cbrt(max(0.0, np.linalg.det(H)))


def score(X, U, Y, V, R, t, s=0.06):
    """Bidirectional normal diversity. t has shape (3,)."""
    a = directional(X, U, Y, V, R, t, s)
    b = directional(Y, V, X, U, R.T, -R.T @ t, s)
    return 2 * a * b / (a + b + 1e-12)


def accept(d_new, d_old, support_new, support_old, gamma=2.0):
    """Spatial support values are supplied by the caller."""
    return d_new > d_old and (
        support_new > support_old or d_new > gamma * d_old
    )


if __name__ == "__main__":
    X = np.eye(3)
    R = np.array([[0., -1., 0.], [1., 0., 0.], [0., 0., 1.]])
    t = np.array([0.1, 0.2, -0.3])
    Y = X @ R.T + t
    for U in (np.eye(3), np.tile([0., 0., 1.], (3, 1))):
        print(round(score(X, U, Y, U @ R.T, R, t), 6))
    # Three orthogonal normals give 1.0, parallel normals give 0.0.
