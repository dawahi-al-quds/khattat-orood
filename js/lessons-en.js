/* English lesson library (loaded only by en.html; replaces the Arabic one). General teaching content: check it against your textbook. */
(function (root) {
  'use strict';
  if (!root.KI18n.EN) return;
  const L = [];
  const add = (grade, title, body) => L.push({ grade, title, body: body.trim() });

  add(1, 'Addition up to 10', `
[Objectives]
- Add two numbers with a total of 10 or less.
- Model addition with objects.
- Use the symbols + and = correctly.
[Warm-up]
Laila has 3 figs and her grandmother gives her 2 more. How many figs does she have now?
[Concepts]
Addition puts two groups together.
Count the first group, then keep counting with the second.
Eq: 3 + 2 = 5
Changing the order gives the same total.
Eq: 2 + 3 = 5
[Examples]
Q: What is 4 + 3?
Step: Start at 4 and count three more: 5, 6, 7.
Eq: 4 + 3 = 7
Q: What is 6 + 0?
Step: Adding zero does not change a number.
Eq: 6 + 0 = 6
[Figure]
numberline|from=0;to=10;marks=4, 7
[Choice]
5 + 4 equals:
- 8
* 9
- 10
Which one makes 6?
* 4 + 2
- 5 + 2
- 3 + 4
[Blank]
7 + ______ = 10 :: 3
2 + 6 = ______ :: 8
[TrueFalse]
3 + 5 = 8 :: true
4 + 4 = 9 :: false
[Group]
Time: 7
Each group takes 10 buttons and finds every way to make 10.
[Individual]
Time: 5
Draw circles to show 5 + 3, then write the total.
[Assessment]
What is 2 + 7? :: 9
Sami has 4 pens and buys 4 more. How many now? :: 8 pens
[Homework]
- Find: 1 + 6, 5 + 5, 3 + 3
- Draw an addition story from home.
[Closing]
Great counting!`);

  add(2, 'Addition with regrouping', `
[Objectives]
- Add two-digit numbers with regrouping.
- Name the ones and tens places.
- Solve a real-life addition problem.
[Warm-up]
The class library has 27 books and students donate 15 more. How many books are there now?
[Concepts]
Start adding in the ones place.
Eq: 7 + 5 = 12
Ten ones make one ten: write 2 and carry 1.
Add the tens together with the carried ten.
Eq: 1 + 2 + 1 = 4
[Examples]
Q: Find 38 + 46.
Step: Ones: 8 + 6 = 14, write 4 and carry 1.
Step: Tens: 1 + 3 + 4 = 8.
Eq: 38 + 46 = 84
[Choice]
29 + 13 equals:
- 32
* 42
- 52
[Blank]
18 + 5 = ______ :: 23
10 ones make ______ ten. :: 1
[TrueFalse]
45 + 17 = 62 :: true
36 + 26 = 52 :: false
[Group]
Time: 8
Play shop: choose two items and add their prices.
[Individual]
Time: 5
Solve: 57 + 25 and 49 + 34
[Assessment]
What is 64 + 19? :: 83
What is 27 + 15? :: 42
[Homework]
- Find: 76 + 18, 55 + 29
- Write and solve a problem from the market.
[Closing]
Excellent work!`);

  add(3, 'Meaning of multiplication', `
[Objectives]
- Explain multiplication as repeated addition.
- Write equal groups as a multiplication sentence.
- Discover the commutative property.
[Warm-up]
There are 4 plates with 3 olives on each. How can we find the total quickly?
[Concepts]
Equal groups have the same number of items.
Eq: 3 + 3 + 3 + 3 = 12
Repeated addition can be written as multiplication.
Eq: 4 × 3 = 12
The numbers being multiplied are factors; the answer is the product.
[Examples]
Q: Write 5 + 5 + 5 as a multiplication.
Step: The number 5 is repeated 3 times.
Eq: 3 × 5 = 15
[Choice]
6 + 6 is the same as:
* 2 × 6
- 6 × 6
- 2 + 6
[Blank]
7 × 2 = ______ :: 14
3 × 4 = 4 × ______ :: 3
[TrueFalse]
Any number × 1 equals that number. :: true
5 × 0 = 5 :: false
[Group]
Time: 8
Build arrays with product 12 using cubes and write the sentences.
[Individual]
Time: 5
Draw 3 groups of 4 stars and write the multiplication.
[Assessment]
What is 4 × 5? :: 20
Write 2 + 2 + 2 + 2 as a multiplication. :: 4 × 2
[Homework]
- Find: 2 × 8, 3 × 6, 5 × 7
[Closing]
Next: times tables!`);

  add(4, 'Perimeter of rectangles and squares', `
[Objectives]
- Define perimeter.
- Find the perimeter of a rectangle and a square.
- Use perimeter in real situations.
[Warm-up]
Abu Ahmad wants to fence his rectangular garden. What must he calculate?
[Concepts]
Perimeter is the distance around a shape.
Perimeter of a rectangle:
Eq: P = 2 × (length + width)
Perimeter of a square:
Eq: P = 4 × side
[Examples]
Q: A rectangle is 8 m long and 5 m wide. Find its perimeter.
Step: Add length and width: 8 + 5 = 13.
Step: Multiply by 2.
Eq: P = 2 × 13 = 26
Step: The perimeter is 26 m.
[Choice]
A square has side 6 cm. Its perimeter is:
- 12 cm
* 24 cm
- 36 cm
[Blank]
A 7 cm by 3 cm rectangle has perimeter ______ cm. :: 20
[TrueFalse]
Perimeter is measured in units of length. :: true
The perimeter of a square is side × side. :: false
[Group]
Time: 10
Measure the perimeter of the classroom and compare results.
[Individual]
Time: 5
Find the perimeter of your notebook cover.
[Assessment]
A square has perimeter 36 cm. What is its side? :: 9 cm
Find the perimeter of a 10 cm by 4 cm rectangle. :: 28 cm
[Homework]
- Find the perimeter of a window at home.
- A rectangle has perimeter 30 m and length 9 m. Find its width.
[Closing]
Well done!`);

  add(5, 'Adding fractions', `
[Objectives]
- Add fractions with the same denominator.
- Find a common denominator.
- Simplify the answer.
[Warm-up]
Kareem ate a quarter of a flatbread, then half of it. How much did he eat?
[Concepts]
With equal denominators, add the numerators and keep the denominator.
Eq: frac(1, 5) + frac(2, 5) = frac(3, 5)
With different denominators, use the least common multiple.
Eq: frac(1, 4) + frac(1, 2) = frac(1, 4) + frac(2, 4) = frac(3, 4)
[Examples]
Q: Add and simplify:
Eq: frac(1, 3) + frac(1, 6)
Step: The least common multiple of the denominators is 6.
Eq: frac(2, 6) + frac(1, 6) = frac(3, 6)
Step: Divide top and bottom by 3.
Eq: frac(3, 6) = frac(1, 2)
[Choice]
Three eighths plus two eighths is:
- five sixteenths
* five eighths
- six eighths
[Blank]
The least common multiple of 4 and 6 is ______ :: 12
[TrueFalse]
To add fractions we add the denominators. :: false
A half plus a half is one whole. :: true
[Group]
Time: 10
Use fraction strips to show a half plus a third.
[Individual]
Time: 7
Add two fifths and one tenth, then simplify.
[Assessment]
Eq: frac(2, 7) + frac(3, 7)
What is the sum above? :: five sevenths
What is a quarter plus a quarter, simplified? :: one half
[Homework]
- Add two thirds and one quarter.
- Write a kitchen problem that adds fractions.
[Closing]
Brilliant!`);

  add(6, 'Area of a triangle', `
[Objectives]
- Derive the triangle area formula from a rectangle.
- Identify a base and its height.
- Calculate the area of a triangle.
[Warm-up]
A triangular field is planted with thyme. How can we find its area?
[Concepts]
A diagonal splits a rectangle into two identical triangles.
A triangle's area is half the rectangle with the same base and height.
Eq: A = frac(1, 2) × b × h
Here b is the base and h is the perpendicular height.
[Figure]
triangle|a=8;b=6;c=7
[Examples]
Q: A triangle has base 10 cm and height 6 cm. Find its area.
Step: Substitute into the formula.
Eq: A = frac(1, 2) × 10 × 6 = 30
Step: The area is 30 square cm.
[Choice]
The area of a triangle with base 8 cm and height 5 cm is:
- 40 cm²
* 20 cm²
- 13 cm²
[Blank]
A triangle with area 24 and base 8 has height ______ :: 6
[TrueFalse]
The height is perpendicular to the base or its extension. :: true
The area of a triangle is base × height. :: false
[Group]
Time: 10
Cut a paper rectangle along its diagonal and compare the two triangles.
[Individual]
Time: 5
Draw a triangle on squared paper and find its area.
[Assessment]
Base 12, height 7: what is the area? :: 42
A right triangle has legs 3 and 4. What is its area? :: 6
[Homework]
- Find the area of three triangles you draw.
[Closing]
Thank you for your effort!`);

  add(7, 'Adding integers', `
[Objectives]
- Model integer addition on a number line.
- State the two addition rules.
- Use integers in real situations.
[Warm-up]
The night temperature in Ramallah is -2 and then rises 7 degrees. What is it now?
[Concepts]
A positive number moves toward greater numbers, a negative one toward smaller.
Same signs: add the absolute values and keep the sign.
Eq: (-3) + (-4) = -7
Different signs: subtract the absolute values and take the sign of the larger one.
Eq: (-2) + 7 = 5
[Figure]
numberline|from=-8;to=8;marks=-2, 5
[Examples]
Q: Find 6 + (-9).
Step: The signs differ, so subtract: 9 - 6 = 3.
Step: The larger absolute value is negative.
Eq: 6 + (-9) = -3
[Choice]
(-5) + (-5) equals:
- 0
* -10
- 10
[Blank]
The additive inverse of 8 is ______ :: -8
[TrueFalse]
A number plus its additive inverse is zero. :: true
The sum of two negative numbers is positive. :: false
[Group]
Time: 10
Card game with positive and negative cards: each group finds its balance.
[Individual]
Time: 6
Find: (-12) + 4 and 15 + (-15)
[Assessment]
What is (-7) + 3? :: -4
What is 11 + (-6)? :: 5
[Homework]
- Find: (-9) + (-8), 14 + (-20), (-6) + 6
[Closing]
See you next time!`);

  add(8, 'The Pythagorean theorem', `
[Objectives]
- State the Pythagorean theorem.
- Find a missing side of a right triangle.
- Use the converse of the theorem.
[Warm-up]
A 5 m ladder leans on a wall with its foot 3 m away. How high does it reach?
[Concepts]
The hypotenuse is opposite the right angle and is the longest side.
The square of the hypotenuse equals the sum of the squares of the legs.
Eq: c^2 = a^2 + b^2
Converse: if this holds, the triangle is right-angled.
[Figure]
triangle|a=4;b=5;c=3
[Examples]
Q: Solve the ladder problem.
Eq: 5^2 = 3^2 + h^2
Step: Subtract 9 from both sides.
Eq: h^2 = 25 - 9 = 16
Eq: h = sqrt(16) = 4
Step: The ladder reaches 4 m.
[Choice]
The legs are 6 and 8, so the hypotenuse is:
- 14
* 10
- 100
[Blank]
Hypotenuse 13 and one leg 5: the other leg is ______ :: 12
[TrueFalse]
2, 3, 4 form a right triangle. :: false
9, 12, 15 form a right triangle. :: true
[Group]
Time: 10
Draw squares on the sides of a 3, 4, 5 triangle and count unit squares.
[Individual]
Time: 7
Find the diagonal of a 5 by 12 rectangle.
[Assessment]
Legs 8 and 15: what is the hypotenuse? :: 17
Is 7, 24, 25 a right triangle? :: yes
[Homework]
- Hypotenuse 10 and one leg 6: find the other leg.
- Find another Pythagorean triple.
[Closing]
Well done!`);

  add(9, 'Solving quadratic equations by factoring', `
[Objectives]
- Factor a quadratic expression.
- Use the zero-product property.
- Check the solutions.
[Warm-up]
A rectangular garden is 2 m longer than it is wide and has area 24 square metres. What are its sides?
[Concepts]
The standard form of a quadratic equation:
Eq: ax^2 + bx + c = 0
When a = 1, find two numbers with product c and sum b.
Zero-product property: if a product is zero, at least one factor is zero.
[Examples]
Q: Solve:
Eq: x^2 + 2x - 24 = 0
Step: The numbers are 6 and -4.
Eq: (x + 6)(x - 4) = 0
Eq: x = -6 , x = 4
Step: The width is 4 m (a length is not negative) and the length is 6 m.
[Choice]
The roots of (x - 2)(x + 5) = 0 are:
- -2 and 5
* 2 and -5
- 2 and 5
[Blank]
x^2 - 9 = (x - 3)(x + ______) :: 3
[TrueFalse]
x^2 = 16 has two solutions. :: true
x = 0 is not a solution of x^2 - 5x = 0 :: false
[Group]
Time: 10
Write an equation with given roots and swap with another group.
[Individual]
Time: 7
Solve: x^2 - 7x + 12 = 0
[Assessment]
Solve: x^2 - 5x + 6 = 0 :: x = 2 or x = 3
Solve: x^2 - 4x = 0 :: x = 0 or x = 4
[Homework]
- Solve: x^2 + 8x + 15 = 0
- Solve: x^2 - x - 12 = 0
[Closing]
Good luck!`);

  add(10, 'Quadratic functions', `
[Objectives]
- Recognise a quadratic function.
- Find the vertex and axis of symmetry.
- Graph the function.
[Warm-up]
What path does a ball follow when thrown upwards?
[Concepts]
General form, where a is not zero:
Eq: f(x) = ax^2 + bx + c
If a is positive the parabola opens upwards, if negative it opens downwards.
The x-coordinate of the vertex:
Eq: x = frac(-b, 2a)
[Figure]
func|expr=x^2 - 4x + 3;range=6
[Examples]
Q: Find the vertex of:
Eq: f(x) = x^2 - 4x + 3
Step: a = 1 , b = -4
Eq: x = frac(4, 2) = 2
Eq: f(2) = 4 - 8 + 3 = -1
Step: The vertex (2, -1) is a minimum point.
[Choice]
The graph of f(x) = -x^2 + 1 opens:
- upwards
* downwards
- to the right
[Blank]
The axis of symmetry of f(x) = x^2 + 6x is x = ______ :: -3
[TrueFalse]
The y-intercept equals f(0). :: true
Every quadratic function crosses the x-axis twice. :: false
[Group]
Time: 12
Graph x^2, 2x^2 and -x^2 and compare.
[Individual]
Time: 8
Find the vertex of f(x) = x^2 + 2x - 3
[Assessment]
What is the vertex of f(x) = x^2 - 6x? :: (3, -9)
What is the y-intercept of f(x) = 2x^2 - 5? :: -5
[Homework]
- Graph f(x) = -x^2 + 4
[Closing]
Keep shining!`);

  add(10, 'Trigonometric ratios', `
[Objectives]
- Define sine, cosine and tangent.
- Find the ratios in a right triangle.
- Use a ratio to find a missing length.
[Warm-up]
How can we measure the height of a minaret without climbing it?
[Concepts]
Eq: sin θ = frac(opposite, hypotenuse)
Eq: cos θ = frac(adjacent, hypotenuse)
Eq: tan θ = frac(opposite, adjacent)
The basic identity:
Eq: sin^2 θ + cos^2 θ = 1
[Figure]
triangle|a=4;b=5;c=3
[Examples]
Q: A right triangle has opposite 3 and adjacent 4. Find sin θ.
Step: Find the hypotenuse with Pythagoras.
Eq: hypotenuse = sqrt(9 + 16) = 5
Eq: sin θ = frac(3, 5)
[Choice]
tan 45° equals:
- 0
* 1
- 2
[Blank]
sin 30° = ______ :: one half
[TrueFalse]
cos 0° = 1 :: true
A sine can be greater than 1. :: false
[Group]
Time: 15
Make a simple clinometer and measure a pole in the yard.
[Individual]
Time: 7
If sin θ is five thirteenths, find cos θ.
[Assessment]
What is cos 60°? :: one half
What is sin 90°? :: 1
[Homework]
- Find the three ratios for a triangle with sides 8, 15, 17.
[Closing]
See you next lesson!`);

  add(11, 'Arithmetic sequences', `
[Objectives]
- Recognise an arithmetic sequence.
- Use the general term.
- Find the sum of terms.
[Warm-up]
Saleem saves 10 shekels in week one and adds 5 more each week. How much does he save in week ten?
[Concepts]
In an arithmetic sequence the difference d between consecutive terms is constant.
The general term:
Eq: a_n = a + (n - 1)d
The sum of the first n terms:
Eq: S_n = frac(n, 2) (2a + (n - 1)d)
[Examples]
Q: Find the tenth term in Saleem's problem.
Step: a = 10 , d = 5 , n = 10
Eq: a_10 = 10 + 9 × 5 = 55
Step: He saves 55 shekels.
Q: Find the total saved in 10 weeks.
Eq: S_10 = frac(10, 2) (10 + 55) = 325
[Choice]
The common difference of 7, 4, 1, ... is:
- 3
* -3
- 4
[Blank]
The fifth term of 2, 6, 10, ... is ______ :: 18
[TrueFalse]
1, 2, 4, 8 is arithmetic. :: false
A constant sequence is arithmetic with difference zero. :: true
[Group]
Time: 10
Build a matchstick pattern and find its general term.
[Individual]
Time: 7
Add the natural numbers from 1 to 50.
[Assessment]
What is the 20th term of 3, 5, 7, ...? :: 41
Eq: sum(k=1, 5, k)
What is the value of the sum above? :: 15
[Homework]
- The third term is 11 and the seventh is 27. Find a and d.
[Closing]
Success to all!`);

  add(11, 'Limits of functions', `
[Objectives]
- Explain the idea of a limit.
- Find a limit by substitution.
- Handle an indeterminate form by factoring.
[Warm-up]
You walk half the remaining distance to the door each step. What does the distance approach?
[Concepts]
A limit is the value a function approaches as x approaches a number.
Start with direct substitution.
Eq: lim(x, 3, 2x + 1) = 7
If you get zero over zero, factor and simplify.
[Examples]
Q: Find the limit:
Eq: lim(x, 2, frac(x^2 - 4, x - 2))
Step: Substitution gives zero over zero, so factor.
Eq: frac((x - 2)(x + 2), x - 2) = x + 2
Eq: lim(x, 2, x + 2) = 4
[Choice]
The limit of f(x) = 5 as x approaches 1 is:
- 1
* 5
- 6
[Blank]
The limit of x^2 as x approaches 3 is ______ :: 9
[TrueFalse]
A limit can exist where the function is undefined. :: true
A limit always equals the function value. :: false
[Group]
Time: 10
Make a value table from both sides and guess the limit.
[Individual]
Time: 7
Find the limit of (x^2 - 9) over (x - 3) as x approaches 3.
[Assessment]
Limit of 3x - 2 as x approaches 4? :: 10
Limit of (x^2 - 1) over (x - 1) as x approaches 1? :: 2
[Homework]
- Find the limit of (x^2 - 5x + 6) over (x - 2) as x approaches 2.
[Closing]
Great thinking!`);

  add(12, 'Rules of differentiation', `
[Objectives]
- Differentiate a power.
- Differentiate sums and differences.
- Read the derivative as the slope of a tangent.
[Warm-up]
A car's speedometer shows instantaneous speed. How is it related to rate of change?
[Concepts]
The derivative of a constant is zero.
The power rule:
Eq: f(x) = x^n ⇒ f'(x) = nx^(n-1)
The derivative of a sum is the sum of the derivatives.
The slope of the tangent at x = a is f'(a).
[Examples]
Q: Differentiate:
Eq: f(x) = 3x^4 - 5x + 2
Step: Differentiate term by term.
Eq: f'(x) = 12x^3 - 5
Q: Find the tangent slope of y = x^2 at x = 3.
Eq: frac(dy, dx) = 2x
Step: Slope = 2 × 3 = 6
[Choice]
The derivative of x^5 is:
- x^4
* 5x^4
- 5x^5
[Blank]
If f(x) = 7x then f'(x) = ______ :: 7
[TrueFalse]
The derivative of 10 is zero. :: true
If f(x) = x^2 then f'(4) = 16 :: false
[Group]
Time: 10
Graph a function, draw a tangent, estimate its slope and check.
[Individual]
Time: 7
Differentiate f(x) = 2x^3 + x^2 - 9
[Assessment]
What is the derivative of 4x^2? :: 8x
What is the tangent slope of x^3 at x = 2? :: 12
[Homework]
- Differentiate f(x) = x^6 - 4x^2 + x
[Closing]
Good luck in your exams!`);

  add(12, 'Indefinite integrals', `
[Objectives]
- Explain integration as the reverse of differentiation.
- Use the power rule for integrals.
- Find the constant from a given condition.
[Warm-up]
If we know a body's speed at every moment, how can we find its position?
[Concepts]
An indefinite integral gives all antiderivatives.
The power rule, where n is not -1:
Eq: int(x^n dx) = frac(x^(n+1), n+1) + C
The integral of a sum is the sum of the integrals.
[Examples]
Q: Find:
Eq: int((3x^2 + 4x) dx)
Step: Integrate term by term.
Eq: x^3 + 2x^2 + C
Q: Evaluate the definite integral:
Eq: int(1, 3, 2x dx)
Step: An antiderivative is x^2; subtract its value at the lower limit from its value at the upper limit.
Eq: 3^2 - 1^2 = 9 - 1 = 8
[Choice]
The integral of 5 with respect to x is:
- 0
* 5x + C
- 5 + C
[Blank]
The integral of 2x dx is x^______ + C :: 2
[TrueFalse]
Differentiating an indefinite integral gives back the integrand. :: true
The integral of x dx is x^2 + C :: false
[Group]
Time: 10
Match cards of functions and their derivatives.
[Individual]
Time: 7
Find the integral of (4x^3 - 1) dx
[Assessment]
Integral of 3x^2 dx? :: x^3 + C
If f'(x) = 2x and f(0) = 1, what is f(x)? :: x^2 + 1
[Homework]
- Integrate (6x^2 + 2x - 5) dx
[Closing]
All the best!`);

  const F = [
    [3, 'Commutative property', 'a × b = b × a'],
    [4, 'Perimeter of a rectangle', 'P = 2 × (l + w)'],
    [4, 'Area of a rectangle', 'A = l × w'],
    [5, 'Adding two fractions', 'frac(a, b) + frac(c, d) = frac(ad + bc, bd)'],
    [6, 'Area of a triangle', 'A = frac(1, 2) × b × h'],
    [7, 'Circumference', 'C = 2 π r'],
    [7, 'Area of a circle', 'A = π r^2'],
    [8, 'Pythagoras', 'c^2 = a^2 + b^2'],
    [8, 'Slope', 'm = frac(y_2 - y_1, x_2 - x_1)'],
    [9, 'Quadratic formula', 'x = frac(-b ± sqrt(b^2 - 4ac), 2a)'],
    [9, 'Difference of squares', 'x^2 - y^2 = (x - y)(x + y)'],
    [10, 'Trigonometric identity', 'sin^2 θ + cos^2 θ = 1'],
    [10, 'Distance between two points', 'd = sqrt((x_2 - x_1)^2 + (y_2 - y_1)^2)'],
    [11, 'Arithmetic general term', 'a_n = a + (n - 1)d'],
    [11, 'Sum of integers', 'sum(k=1, n, k) = frac(n(n+1), 2)'],
    [11, 'Solution set', 'x ∈ {1, 2, 3}'],
    [12, 'Definition of derivative', "f'(x) = lim(h, 0, frac(f(x+h) - f(x), h))"],
    [12, 'Product rule', "(fg)' = fg' + gf'"],
    [12, 'Power integral', 'int(x^n dx) = frac(x^(n+1), n+1) + C']
  ].map(([grade, name, eq]) => ({ grade, name, eq }));

  const skeleton = title => `
[Objectives]
- (knowledge objective for "${title}")
- (skill objective)
- (attitude objective)
[Warm-up]
(a real-life situation that introduces "${title}")
[Concepts]
(first concept)
(second concept)
[Examples]
Q: (example)
Step: (step one)
Step: (step two)
[Choice]
(question)
* (correct answer)
- (other)
- (other)
[Blank]
(sentence with ______) :: (answer)
[TrueFalse]
(statement) :: true
[Group]
Time: 10
(group activity)
[Individual]
Time: 5
(individual activity)
[Assessment]
(question) :: (answer)
[Homework]
- (homework question)
[Closing]
Thank you`.trim();

  root.KLessons = { lessons: L, formulas: F, skeleton };
})(typeof window !== 'undefined' ? window : globalThis);
