# STRADA Native — Unreal Engine 5

This folder is a **separate native Unreal project**. The existing browser game at the repository root is intentionally unchanged.

## Open the project

1. Install Unreal Engine **5.6** through the Epic Games Launcher.
2. Open `STRADAUnreal.uproject` from this folder.
3. Allow Unreal to generate project files and compile the C++ module.
4. Open the project in the Unreal Editor.

The first commit is a source foundation, not a finished playable conversion. It contains the project descriptor, game/editor targets, a native game-mode entry point, Chaos Vehicles and Enhanced Input plugin declarations, and a modern rendering baseline.

## Migration plan

1. **Project and stability foundation** — deterministic startup, logging, asset validation, save versioning, crash diagnostics and clean shutdown.
2. **World foundation** — migrate the road network and terrain into World Partition; preserve the recognizable route and major landmarks.
3. **Driving** — build a Chaos Vehicles pawn, wheel setups, suspension, tire friction profiles, drivetrain, assists and collision tuning.
4. **World art** — migrate and validate source meshes/materials; use Nanite selectively, HLOD/streaming and instancing for scale.
5. **Lighting and weather** — Lumen, Virtual Shadow Maps, time of day, rain/wet surfaces, fog, snow, wind and water.
6. **Audio and UI** — engine/transmission/tire/environment audio, loading flow, menus, camera modes and settings.
7. **Performance and QA** — profile CPU/GPU/memory, scalable presets, automated source checks, then editor and packaged-build tests.

## Performance policy

- Initial target: stable 60 FPS while the world is being migrated; optimize toward a stable 120 FPS after representative content exists.
- Do not enable every expensive feature at maximum quality without profiling.
- Use LOD/HLOD, World Partition streaming, instanced foliage, texture streaming and bounded effects.
- Keep a scalable fallback path for hardware that cannot sustain the highest settings.

## Important limits

- GitHub-hosted source checks do **not** compile Unreal Engine or validate a rendered scene. A real Unreal Editor build and in-editor visual/physics QA are still required.
- No original map, vehicle assets, Blender source files or browser-game features are deleted or moved by this scaffold.
- Lumen, Nanite and Chaos Vehicles are configured as the intended native technology path; they are not evidence that the world or vehicle conversion is already complete.
