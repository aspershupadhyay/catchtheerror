import numpy as np

TALL, WIDE = 10, 8

class Catch:  # many games side by side, to save time
    def __init__(self, games, seed=0):
        self.dice = np.random.default_rng(seed)
        self.all = np.arange(games)
        self.row = np.zeros(games, int)
        self.ball, self.bat = self.dice.integers(0, WIDE, (2, games))

    def screen(self):
        dots = np.zeros((len(self.all), TALL, WIDE), "float32")
        dots[self.all, self.row, self.ball] = 1
        dots[self.all, -1, self.bat] = 1
        return dots

    def move(self, way):  # 0 is left, 1 is stay, 2 is right
        self.bat = np.clip(self.bat + way - 1, 0, WIDE - 1)
        self.row += 1
        over = self.row == TALL - 1
        caught = np.where(self.ball == self.bat, 1.0, -1.0)
        self.row[over] = 0
        self.ball[over] = self.dice.integers(0, WIDE, over.sum())
        return (caught * over).astype("f4"), over.astype("f4")
