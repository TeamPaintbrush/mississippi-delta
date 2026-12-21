# Bayou Main Street building review

In **Play** or **Explore Town**, cross the bayou on Gin Road going south, then turn east onto Porch Lane. Look for the raised house with a louvered dormer on the north side. The structural shells and collision boundaries remain in place. The new Blender meshes supply the architectural details and freight stacks.

| Location | Before · 51c77e6 | With Blender parts |
| --- | --- | --- |
| Porch Lane · roof, raised porch and dirt road | [![Original porch](before-porch.jpg)](before-porch.jpg) | [![Updated porch](after-porch.jpg)](after-porch.jpg) |
| Main Street · storefront awnings | [![Original shops](before-shops.jpg)](before-shops.jpg) | [![Updated shops](after-shops.jpg)](after-shops.jpg) |
| Industrial district · warehouse roof and freight | [![Original warehouse](before-mill.jpg)](before-mill.jpg) | [![Updated warehouse](after-mill.jpg)](after-mill.jpg) |

## Cost of the update

The shared GLB is 268,772 bytes. Town.zip grew by 60,062 bytes and Deputy.zip by 60,065 bytes.

These are short software-renderer samples in headless Chromium with SwiftShader. Each uses ten animation frames after loading, a 1280 × 800 viewport at 0.9 device scale, reduced motion, the same zoom and dry weather at 16:50. The HUD was hidden and the starting coordinates overridden for the captures. Frame rates vary with shared CPU load. Check the target PC GPU before expanding the model budget.

| Camera position (x, z) | FPS before → after | Draw calls | Triangles |
| --- | --- | --- | --- |
| Porch Lane (58, 105) | 1.80 → 1.30 | 65 → 81 | 215,740 → 242,624 |
| Shops (−21, −8) | 1.23 → 1.21 | 128 → 132 | 182,340 → 187,260 |
| Industrial (−14, −72) | 1.42 → 1.22 | 38 → 46 | 85,184 → 103,388 |
