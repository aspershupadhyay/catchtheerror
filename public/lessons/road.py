import math

import torch
from torch import nn

torch.set_num_threads(1)

def middle(angle):                 # a round course with three bends
    return 1 + 0.25 * torch.sin(3 * angle)

def expert(px, py, head):
    """looks a little way ahead and steers for the middle of the road"""
    ahead = torch.atan2(py, px) + 0.25
    tx, ty = middle(ahead) * torch.cos(ahead), middle(ahead) * torch.sin(ahead)
    want = torch.atan2(ty - py, tx - px) - head
    want = torch.atan2(torch.sin(want), torch.cos(want))
    return (3 * want).clamp(-3, 3)

def drive(who, cars, gust, steps=300):
    """every car goes until it leaves the road, about four laps"""
    angle = torch.rand(cars) * 2 * math.pi
    px, py = middle(angle) * torch.cos(angle), middle(angle) * torch.sin(angle)
    head = angle + math.pi / 2
    on, looks, right, laps = torch.ones(cars, dtype=torch.bool), [], [], 0
    for step in range(steps):
        look = torch.stack([px, py, torch.cos(head), torch.sin(head)], 1)
        answer = expert(px, py, head)
        looks.append(look[on])
        right.append(answer[on])
        head = head + 0.1 * (answer if who is None else who(look)[:, 0])
        head = head + gust * torch.randn(cars)
        px, py = px + 0.1 * torch.cos(head), py + 0.1 * torch.sin(head)
        off = torch.hypot(px, py) - middle(torch.atan2(py, px))
        on = on & (off.abs() < 0.15)
        laps += on.float().mean().item()
    return on.float().mean().item(), torch.cat(looks), torch.cat(right), laps

def imitate(looks, right, rounds=1500):
    torch.manual_seed(0)
    net = nn.Sequential(nn.Linear(4, 64), nn.Tanh(), nn.Linear(64, 64),
                        nn.Tanh(), nn.Linear(64, 1))
    adam = torch.optim.Adam(net.parameters(), lr=0.003)
    for step in range(rounds):
        some = torch.randint(0, len(looks), (256,))
        loss = ((net(looks[some])[:, 0] - right[some]) ** 2).mean()
        adam.zero_grad()
        loss.backward()
        adam.step()
    return net.requires_grad_(False), loss.item()
