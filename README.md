# Snake AI Pro

Classic Snake game featuring an automated mode powered by the A* pathfinding algorithm.

## How It Works
The game allows for both manual control and AI-driven gameplay. In manual mode, the user controls the snake using WASD keys. In AI mode, the game calculates the optimal path from the snake's head to the food position, avoiding obstacles like walls and the snake's own body.

## Implementation Details
The project was built using HTML, CSS, and JavaScript. The architecture utilizes a Game State pattern to manage transitions between the menu, active gameplay, and game over screens.

## The A* Algorithm
The AI implementation relies on the A* (A-star) algorithm to determine the shortest path to the target. It evaluates nodes based on the cost function:

$$f(n) = g(n) + h(n)$$

Where:
* **g(n)** is the cost of the path from the start node to node n.
* **h(n)** is the heuristic estimate of the cost from node n to the goal (calculated using the Manhattan distance).

Additionally, a safety function is implemented to prevent the AI from entering dead ends when a direct path is not immediately viable.
