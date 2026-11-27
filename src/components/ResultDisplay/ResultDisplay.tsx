import { Col, Container, Image, Row } from 'react-bootstrap';
import type { OpeningResult, OpeningSession } from '../../types/state';
import type { Maybe } from '../../types/utils';
import Chart from 'react-apexcharts';
import type { ApexOptions } from 'apexcharts';
import type { LootDrop } from '../../types/lootTable';

export default function ResultDisplay({
    session,
    simulationResult,
    lastResult,
}: {
    session: OpeningSession;
    simulationResult: Maybe<number[]>;
    lastResult: OpeningResult[];
}) {
    const renderSimulationResultGraph = () => {
        if (!simulationResult?.length) return;

        const sortedResults = simulationResult.sort((a, b) => a - b);

        const firstQuartile = sortedResults[Math.round(sortedResults.length / 4)];
        const median = sortedResults[Math.round(sortedResults.length / 2)];
        const thirdQuartile = sortedResults[Math.round(sortedResults.length / 4) * 3];

        const min = sortedResults[0];
        const avg = Math.round(sortedResults.reduce((acc, val) => acc + val, 0) / sortedResults.length);
        const max = sortedResults[sortedResults.length - 1];

        const series = [
            {
                name: 'Simulations with this result',
                data: Array.from(new Set(sortedResults)).map((x) => ({
                    x: x,
                    y: sortedResults.filter((val) => val === x).length,
                })),
            },
        ];

        const options = {
            title: {
                text: `${new Intl.NumberFormat('en-US').format(simulationResult.length).replaceAll(',', ' ')} simulations`,
            },
            tooltip: {
                enabled: true,
            },
            chart: {
                id: 'simulation-chart',
                background: 'white',
                toolbar: {
                    show: false,
                },
            },
            xaxis: {
                type: 'numeric',
                title: {
                    text: 'Number of boxes purchased',
                },
            },
            yaxis: {
                title: {
                    text: 'Frequency',
                },
            },
            dataLabels: {
                enabled: false,
            },
            stroke: {
                curve: 'smooth',
            },
        } as unknown as ApexOptions;

        return (
            <Container className="d-flex flex-column justify-content-center">
                {simulationResult.length >= 8000 && (
                    <>
                        <Container className="w-auto m-auto d-md-none d-inline-block">
                            <h4>Results after {simulationResult.length} iterations</h4>
                            <p className="text-muted">
                                <i>Screen too small to display a graph)</i>
                            </p>
                            <br />
                        </Container>
                        <Container className="d-none d-md-inline-block">
                            <Chart options={options} series={series} type="area" height="450px" />
                        </Container>
                    </>
                )}
                {simulationResult.length < 8000 && (
                    <Container className="w-auto m-auto">
                        <h4>Results after {simulationResult.length} iterations</h4>
                        <p className="text-muted">
                            <i>Launch 8000 simulations or more to generate a graph (disabled on small devices)</i>
                        </p>
                        <br />
                    </Container>
                )}
                <Row className="w-100 p-0 justify-content-center">
                    <Col className="col-auto p-0">
                        <ul>
                            <li>Minimum: {min}</li>
                            <li>Average: {avg}</li>
                            <li>Maximum: {max}</li>
                        </ul>
                    </Col>
                    <Col className="col-auto p-0">
                        <ul>
                            <li>1st Quartile: {firstQuartile}</li>
                            <li>Median: {median}</li>
                            <li>3rd Quartile: {thirdQuartile}</li>
                        </ul>
                    </Col>
                </Row>
            </Container>
        );
    };

    const renderResults = (results: OpeningResult[]) => {
        const aggregatedDrops =
            results.length === 1
                ? results[0].drops.map((drop) => ({
                      name: drop.lootTableBranch.drop.name,
                      amount: drop.amount,
                      rarityInUi: drop.rarityInUi,
                      preSubstitutionName: (drop.lootTableBranch.drop as LootDrop).preSubstitutionName,
                  }))
                : [];

        if (results.length > 1) {
            results
                .flatMap((result) => result.drops)
                .forEach((resultDrop) => {
                    const knownDrop = aggregatedDrops.find(
                        (drop) => drop.name === resultDrop.lootTableBranch.drop.name,
                    );
                    if (knownDrop) {
                        knownDrop.amount += resultDrop.amount;
                        if (knownDrop.rarityInUi === 'filler') {
                            knownDrop.rarityInUi = resultDrop.rarityInUi;
                        }
                        if (knownDrop.rarityInUi === 'secondary' && resultDrop.rarityInUi === 'main') {
                            knownDrop.rarityInUi = 'main';
                        }
                    } else {
                        aggregatedDrops.push({
                            name: resultDrop.lootTableBranch.drop.name,
                            amount: resultDrop.amount,
                            rarityInUi: resultDrop.rarityInUi,
                            preSubstitutionName: undefined,
                        });
                    }
                });
        }

        return aggregatedDrops.map((drop, idx) => (
            <Col key={idx} className="col-4 col-lg-2">
                <Container
                    className={`h-100 d-flex flex-column justify-content-between p-2 bg-gradient rounded text-center ${drop.rarityInUi === 'main' ? 'border border-warning' : ''} ${drop.rarityInUi === 'secondary' ? 'border border-info' : ''}`}
                >
                    <Image
                        src={
                            (drop.preSubstitutionName
                                ? session.referenceLootTableUniqueDrops[drop.preSubstitutionName]?.drop.pictureUrl
                                : session.referenceLootTableUniqueDrops[drop.name]?.drop.pictureUrl) ||
                            'images/default-loot-icon.png'
                        }
                        alt={drop.name}
                        className="object-fit-contain flex-grow-1"
                    />
                    <p>
                        {drop.amount}x {drop.name}
                    </p>
                </Container>
            </Col>
        ));
    };

    return (
        <Container fluid>
            <Row className="d-flex justify-content-center">
                {simulationResult && renderSimulationResultGraph()}
                {lastResult.length > 0 && !simulationResult && renderResults(lastResult)}
                {lastResult.length == 0 && !simulationResult && (
                    <p className="d-block d-lg-none text-center">
                        This app is not intended to be used on a mobile device. If the "open" button is hidden, you can
                        zoom-in, scroll down and zoom-out to collapse the browser's search bar and display the whole
                        page. I would recommend using a PC instead, though, other features may not display as intended
                        either.
                    </p>
                )}
            </Row>
        </Container>
    );
}
