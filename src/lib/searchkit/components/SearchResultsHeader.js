
import React, {useEffect} from "react"

import { useInstantSearch, useConfigure } from "react-instantsearch";
import { Link } from "react-router-dom"
import { useLocation, useNavigate } from "react-router"
import { isHomePath } from "../../appPath"
import { Trans } from 'react-i18next'
import I18n from 'i18next';
import Loader from 'react-loader';

import Close from '@material-ui/icons/Close';
import HelpOutlineIcon from '@material-ui/icons/HelpOutline';

import { GettingStartedLink } from "../../gettingStarted"

import { getPropLabel, fullUri } from '../../../components/App'

function SearchResultsHeader(props) {

  const { that, storageRef, inner, recent, forceSearch } = props

  const searchStatus = useInstantSearch();
  const { indexUiState, status, error, results, refresh, setIndexUiState} = searchStatus
  
  // const { refine } = useCurrentRefinements(props);

  // const confProps = useConfigure({ attribute: "associated_res" });
  // const { refine } = confProps

  // the page filter comes last (see MyConfigure), and may be an OR of several fields on the same RID
  const config = (indexUiState?.configure?.filters??"").split(" AND ").pop().split(" OR ")[0].split(":")  
  const headerKeys = { associated_res: "result.assocNoT", instanceOf: "result.versionsOf", workIsAbout: "result.aboutOf" }
  const routeKeys = { associated_res: "associated", instanceOf: "versions", workIsAbout: "about" }
  
  const label = getPropLabel(that, fullUri("bdo:"+config[1]), false, true, undefined, undefined, storageRef?.current)
  
  //console.log("status:", status, searchStatus)

  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if(isHomePath(location.pathname) && location.search === "") {
      setIndexUiState((prevIndexUiState) => ({
        ...prevIndexUiState,
        refinementList: {
          ...prevIndexUiState.refinementList,
          type: ['Instance'],
        },
      }));
    }
  }, [location])

  useEffect(() => {
    if(results?.processingTimeMS && results?.nbHits === 0) {
      console.log("remove:", searchStatus)

      const latest = JSON.parse(localStorage.getItem('latest_searches') ?? "{}")          
      if(latest[indexUiState.query] && latest[indexUiState.query].pageFilters === indexUiState.configure?.filters) {
        delete latest[indexUiState.query]
        localStorage.setItem('latest_searches', JSON.stringify(latest))
      }
      
    }
  }, [results])

  /* Nearly every door in the archive lands on a result list — the standalone page,
     Recent Acquisitions on the home page, the lists embedded in a person's or a
     place's record — so the orientation for reading one hangs in every one of them,
     opposite the count. The header is already a space-between row, which is what
     puts it in the corner. */
  return <header data-hits={results?.nbHits} data-status={status}>    
    { ["loading"].includes(status) && <Loader className="SRHloader"/>  }
    { !inner && <>{ config.length > 1 && headerKeys[config[0]] 
      ? <h1 class={that.props.locale === "bo" || label?.lang === "bo" ? "has-bo" : ""}>
        <Trans i18nKey={headerKeys[config[0]]} values={{ name: label?.value || config[1] }} components={{ res: <Link to={inner?"/osearch/"+routeKeys[config[0]]+"/"+config[1]+"/search":"/show/bdr:"+config[1]} /> }}/>
        {!inner && 
            <Link className="close-link" to={"/osearch/search" /*+that.props.history.location.search*/} title={I18n.t("resource.back")}
              //target="_blank" // in a new tab otherwise it won't use the same query if given
              onClick={(ev) => {
                //ev.preventDefault()
                //ev.stopPropagation()
                //refine(false)
              }}
            >
              <Close />
              <span className="visually-hidden">Go back to search page</span>
            </Link>
          }</h1>
    : <h1 lang={that.props.locale}>{I18n.t("result.search")}</h1> }</> }
    { status != "error" && (results?.nbHits || status === "idle") && (!recent || forceSearch /*&& indexUiState.query && results?.nbHits === 0*/) && 
        ( inner && !indexUiState.query
          ? <>
            <h3>{I18n.t("resource.explain"+(recent&&!forceSearch?"R":""))}</h3>
            {/* the count the mockup puts opposite that line — the number is already
                on the <header> as data-hits, and types.instance_plural is translated */}
            { results?.nbHits > 0 &&
              <span class="hits-count" lang={that.props.locale}>
                {results.nbHits.toLocaleString(that.props.locale)} {I18n.t("types.instance_plural")}
              </span> }
            <GettingStartedLink className="gs-results gs-results-inner" slug="reading-a-results-page" labelKey="gettingStarted.howToRead"><HelpOutlineIcon /></GettingStartedLink>
          </>
          : <>
            <h3>{I18n.t("result.hit"+(results.query?"KW":""),{count:results?.nbHits, interpolation: {escapeValue: false}, ...results.query?{kw:results.query}:{}})}</h3> 
            <GettingStartedLink className="gs-results" slug="reading-a-results-page" labelKey="gettingStarted.howToRead"><HelpOutlineIcon /></GettingStartedLink>
            <div class={results?.nbHits === 0 ? "no-result inAppSK":""}>{ results?.nbHits === 0 &&  <Trans i18nKey="search.filters.generic" components={{ newline: <br />, parag: <span class={"noR"}/>, list:<li/>, ita:<i/>}} /> }</div>
          </> 
        )
      }
    { status == "error" && 
        <h3>Server error, please retry later.</h3> 
    }
  </header> 
}

export default SearchResultsHeader ;