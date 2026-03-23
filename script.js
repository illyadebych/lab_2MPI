function draw() {

    const v0 = parseFloat(document.getElementById("v0").value);
    const angleDeg = parseFloat(document.getElementById("angle").value);
    const angle = angleDeg * Math.PI / 180;

    const g = 9.81;

    let data = [];

    let t = 0;
    const dt = 0.05;

    while (true) {
        let x = v0 * Math.cos(angle) * t;
        let y = v0 * Math.sin(angle) * t - (g * t * t) / 2;

        if (y < 0) break;

        data.push({ x: x, y: y, t: t });
        t += dt;
    }

    const svg = d3.select("#chart");
    svg.selectAll("*").remove();

    const width = 700;
    const height = 450;

    const xMax = d3.max(data, d => d.x);
    const yMax = d3.max(data, d => d.y);

    const xScale = d3.scaleLinear()
        .domain([0, xMax])
        .range([60, width - 20]);

    const yScale = d3.scaleLinear()
        .domain([0, yMax])
        .range([height - 40, 20]);

    // 🔲 СІТКА
    const xAxis = d3.axisBottom(xScale).ticks(10);
    const yAxis = d3.axisLeft(yScale).ticks(10);

    const xGrid = d3.axisBottom(xScale)
        .tickSize(-(height - 60))
        .tickFormat("");

    const yGrid = d3.axisLeft(yScale)
        .tickSize(-(width - 80))
        .tickFormat("");

    svg.append("g")
        .attr("transform", `translate(0,${height - 40})`)
        .call(xGrid);

    svg.append("g")
        .attr("transform", `translate(60,0)`)
        .call(yGrid);

    // 📊 ОСІ
    svg.append("g")
        .attr("transform", `translate(0,${height - 40})`)
        .call(xAxis);

    svg.append("g")
        .attr("transform", `translate(60,0)`)
        .call(yAxis);

    // 🏷️ ПІДПИСИ ОСЕЙ
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 5)
        .text("X (м)");

    svg.append("text")
        .attr("x", 10)
        .attr("y", height / 2)
        .text("Y (м)");

    // 📈 ЛІНІЯ
    const line = d3.line()
        .x(d => xScale(d.x))
        .y(d => yScale(d.y));

    const path = svg.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "blue")
        .attr("stroke-width", 2)
        .attr("d", line);

    // ✨ Анімація траєкторії
    const length = path.node().getTotalLength();

    path
        .attr("stroke-dasharray", length)
        .attr("stroke-dashoffset", length)
        .transition()
        .duration(2000)
        .attr("stroke-dashoffset", 0);

    // 🔴 КУЛЬКА
    const ball = svg.append("circle")
        .attr("r", 6)
        .attr("fill", "red");

    ball.transition()
        .duration(2000)
        .attrTween("transform", function () {
            return function (t) {
                const point = path.node().getPointAtLength(t * length);
                return `translate(${point.x},${point.y})`;
            };
        });

    // 📊 ОБЧИСЛЕННЯ
    const range = (v0 * v0 * Math.sin(2 * angle)) / g;
    const heightMax = (v0 * v0 * Math.pow(Math.sin(angle), 2)) / (2 * g);
    const timeFlight = (2 * v0 * Math.sin(angle)) / g;

    // 🧾 ВИВІД РЕЗУЛЬТАТІВ
    d3.select("body").select("#results").remove();

    d3.select("body")
        .append("div")
        .attr("id", "results")
        .html(`
            <p><b>Дальність:</b> ${range.toFixed(2)} м</p>
            <p><b>Максимальна висота:</b> ${heightMax.toFixed(2)} м</p>
            <p><b>Час польоту:</b> ${timeFlight.toFixed(2)} с</p>
        `);
}