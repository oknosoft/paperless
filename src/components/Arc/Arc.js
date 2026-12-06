import React from 'react';
import PropTypes from 'prop-types';
import Grid from '@material-ui/core/Grid';
import {withIface} from 'metadata-redux';
import Builder from '../Builder';
import Props from '../Props/Main';
import Profiles from './Profiles';
import withStyles, {WorkPlace, WorkPlaceFrame} from '../App/WorkPlace';

/*
return super.barcodeFin(bar)
      .then(({cnstr, elm, ox}) => {});
*/
class Arc extends WorkPlace {

  barcodeFin(bar) {
    const {state: {full_picture}, editor} = this;
    const {project, constructor: {DimensionRadius, DimensionLine, Filling, ContourVirtual}} = editor;

    return super.barcodeFin(bar)
      .then(({cnstr, elm, ox}) => {
        if((!ox.coordinates.count() || ox.leading_elm) && elm && !ox.leading_product.empty()) {
          const crow = ox.leading_product.coordinates.find({elm});
          if(crow) {
            ox = bar.ox = ox.leading_product;
            cnstr = bar.cnstr = crow.cnstr;
          }
        }
        ox.coordinates.clear({elm_type: ''});
        return project.load(ox, {auto_lines: full_picture, custom_lines: full_picture, mosquito: full_picture, redraw: true, workplace: 'arc'})
          .then(() => {
            if(full_picture) {
              return;
            }

            const contour = project.getItem({cnstr});
            if(contour) {

              // для заполнений отдельная ветка
              const item = elm && editor.elm(elm);
              if(item instanceof Filling) {
                project._attr._builder_props.auto_lines = true;
                project.draw_fragment({elm});
                item.draw_arcr();
              }
              else {
                // рисуем текущий слой
                project.draw_fragment({elm: -cnstr});

                // прячем заполнения
                contour.glasses(true);

                // рисуем спецразмеры импостов
                contour.l_dimensions.draw_by_imposts();

                // подкрашиваем штульпы
                editor.color_shtulps(contour);
                const {by_spec, _opening} = contour.l_visualization;
                by_spec.opacity = 0.4;
                if(_opening) {
                  _opening.opacity = 0.4;
                }

                // расставляем радиусы на гнутых элементах
                contour.l_dimensions.children.filter((dim) => dim instanceof DimensionRadius)
                  .forEach((dim) => dim.remove());

                // показываем номера элементов на палках
                project.l_dimensions.children.filter((dim) => dim instanceof DimensionLine)
                  .forEach((dim) => dim.remove());
                project.l_dimensions.visible = true;
                for(const profile of contour.profiles) {
                  if(!profile.elm_type._manager.impost_lay.includes(profile.elm_type)) {
                    profile.draw_articles(1);
                  }
                  if(!profile.is_linear()) {
                    const {generatrix: gen, rays: {outer}, path} = profile;
                    const p0 = gen.getPointAt(gen.length * 0.7);
                    const p1 = path.getNearestPoint(outer.getNearestPoint(p0));
                    const dr = new DimensionRadius({
                      elm1: profile,
                      p1: path.getOffsetOf(p1).round(),
                      parent: contour.l_dimensions,
                      by_curve: false,
                      ref: `r-${profile.elm}`,
                    });
                    dr.redraw();
                  }
                }
              }

              // вписываем в размер экрана
              if(contour.in_virt_layer) {
                let bl = contour.layer;
                while (bl.layer && !(bl instanceof ContourVirtual)) {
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
      });


  }

  render() {
    const {state: {ox, cnstr, full_picture}, props: {classes}, editor} = this;
    const contour = !full_picture && editor && ox && ox.empty && !ox.empty() && editor.project.getItem({cnstr});
    return <WorkPlaceFrame>
      <Grid item sm={12} md={full_picture ? 9 : 7} className={classes.workplace}>
        <Builder registerChild={this.registerEditor}/>
      </Grid>
      <Grid item sm={12} md={full_picture ? 3 : 5} className={classes.props}>
        <Props ox={ox} cnstr={0} show_spec={false} changeFull={this.changeFull}/>
        {contour && <Profiles {...this.state} contour={contour}/>}
      </Grid>
    </WorkPlaceFrame>;
  }
}

Arc.propTypes = {
  handleIfaceState: PropTypes.func.isRequired,
  title: PropTypes.string,
  classes: PropTypes.object.isRequired,
};

export default withStyles(withIface(Arc));
