import React from 'react';
import PropTypes from 'prop-types';
import Grid from '@material-ui/core/Grid';
import {withIface} from 'metadata-redux';
import Builder from '../Builder';
import Props from '../Props/Main';
import Crooked from './Crooked';
import withStyles, {WorkPlace, WorkPlaceFrame} from '../App/WorkPlace';

class Imposts extends WorkPlace {

  barcodeFin(bar) {
    const {state: {full_picture}, editor: {project, constructor}} = this;
    const {cnstr, ox} = bar;
    const {leading_product, leading_elm} = ox;
    let loader = Promise.resolve(ox);
    if(!leading_product.empty() && leading_elm < 0) {
      loader = leading_product.is_new() ? leading_product.load() : Promise.resolve(leading_product);
    }
    loader.then((projectOx) => project.load(projectOx, {auto_lines: full_picture, custom_lines: full_picture, mosquito: full_picture, redraw: true, workplace: 'imposts'}))
      .then(() => {
        if(full_picture) {
          return;
        }

        clearTimeout(project._attr._vis_timer);

        const contour = project.getItem({cnstr});
        if(contour) {

          // рисуем текущий слой
          project.draw_fragment({elm: -cnstr});

          // прячем заполнения
          contour.glasses(true);

          // рисуем спецразмеры импостов
          contour.l_dimensions.draw_by_imposts();

          // подкрашиваем штульпы
          this.editor.color_shtulps(contour);

          // показываем номера элементов на палках
          project.l_dimensions.visible = true;
          for(const profile of contour.profiles) {
            if(profile.elm_type._manager.impost_lay.includes(profile.elm_type)) {
              profile.draw_articles(1);
            }
          }

          // вписываем в размер экрана
          if(contour.in_virt_layer) {
            let bl = contour.layer;
            while (!(bl instanceof constructor.ContourVirtual)) {
              bl = bl.layer;
            }
            project.zoom_fit(bl.bounds.expand(300));
            bar.vcnstr = bl.cnstr;
          }
          else {
            project.zoom_fit();
          }

          this.setState(bar);
        }
      });
  }

  render() {
    const {state: {full_picture, ox}, props: {classes}} = this;
    return <WorkPlaceFrame>
      <Grid item sm={12} md={full_picture ? 9 : 8} className={classes.workplace}>
        <Builder registerChild={this.registerEditor}/>
      </Grid>
      <Grid item sm={12} md={full_picture ? 3 : 4} className={classes.props}>
        <Props {...this.state} show_spec={false} changeFull={this.changeFull}/>
        {ox && ox.empty && !ox.empty() ? <Crooked {...this.state}/> : null}
      </Grid>
    </WorkPlaceFrame>;
  }
}

Imposts.propTypes = {
  handleIfaceState: PropTypes.func.isRequired,
  title: PropTypes.string,
  classes: PropTypes.object.isRequired,
};

export default withStyles(withIface(Imposts));
