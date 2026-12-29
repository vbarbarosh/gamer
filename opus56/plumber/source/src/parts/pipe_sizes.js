// The three pipes of the shelf, thinnest first. `volume` is litres in one
// cell of pipe, less than in a real one for the wider two, so that a house
// warms sooner; `lin` and `quad` are the friction of one cell, kPa for a flow
// of 1 l/s: a pipe half as wide holds the water back thirty times more.
const pipe_sizes = [
    {name: 'Thin', label: '16 mm', price: 2, width: 0.34, volume: 0.0283, lin: 0.246, quad: 28.5, loss: 0.00006},
    {name: 'Medium', label: '25 mm', price: 4, width: 0.48, volume: 0.055, lin: 0.032, quad: 2.2, loss: 0.00009},
    {name: 'Thick', label: '40 mm', price: 9, width: 0.66, volume: 0.1, lin: 0.005, quad: 0.21, loss: 0.00014},
];

export default pipe_sizes;
