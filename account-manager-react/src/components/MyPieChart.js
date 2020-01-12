import * as React from 'react';

import PieChart, {
  Legend,
  Series,
  Tooltip,
  Format,
  Label,
  Connector,
  Export
} from 'devextreme-react/pie-chart';

const populationByRegions = [{
  region: 'Asia',
  val: 4119626293
}, {
  region: 'Africa',
  val: 1012956064
}, {
  region: 'Northern America',
  val: 344124520
}, {
  region: 'Latin America and the Caribbean',
  val: 590946440
}, {
  region: 'Europe',
  val: 727082222
}, {
  region: 'Oceania',
  val: 35104756
}];

export default class Demo extends React.Component {
  // constructor(props) {
  //   super(props);

    // this.state = {
    //   data,
    //   selection: [],
    // };

    // this.click = ({ targets }) => {
    //   const target = targets[0];
    //   if (target) {
    //     this.setState(({ selection }) => ({
    //       selection: selection[0] && compare(selection[0], target) ? [] : [target],
    //     }));
    //   }
    // };
  // }

  render() {
    // const { data: chartData } = this.state;

    return (
      <PieChart
        id="pie"
        type="doughnut"
        title="The Population of Continents and Regions"
        palette="Soft Pastel"
        dataSource={populationByRegions}
      >
        <Series argumentField="region">
          <Label visible={true} format="millions">
            <Connector visible={true} />
          </Label>
        </Series>
        <Export enabled={true} />
        <Legend
          margin={0}
          horizontalAlignment="right"
          verticalAlignment="top"
        />
        <Tooltip enabled={true} customizeTooltip={this.customizeTooltip}>
          <Format type="millions" />
        </Tooltip>
      </PieChart>
    );
  }
  customizeTooltip(arg) {
    return {
      text: `${arg.valueText} - ${(arg.percent * 100).toFixed(2)}%`
    };
  }
}
